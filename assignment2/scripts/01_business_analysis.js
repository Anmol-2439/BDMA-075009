// Assignment 2 — IMDb business analysis
// Database: IMDb_BDMA | Collection: imdb_cleaned
// Run: mongosh "mongodb://localhost:27017/IMDb_BDMA" --file assignment2/scripts/01_business_analysis.js
// Read-only script: no inserts, updates, deletes, or $out stages.

const titles = db.getCollection("imdb_cleaned");

print("\n==================================================");
print("ASSIGNMENT 2 — DATASET PROFILE");
print("==================================================");

print("Total documents: " + titles.countDocuments({}));
print("Movies: " + titles.countDocuments({ titleType: "movie" }));
print("TV series: " + titles.countDocuments({ titleType: "tvSeries" }));
print("Missing runtime: " + titles.countDocuments({ runtimeMinutes: null }));
print("Missing genres: " + titles.countDocuments({ $or: [{ genres: null }, { genres: { $exists: false } }] }));

print("\n==================================================");
print("BUSINESS PROBLEM 1 — GENRE PORTFOLIO PLANNING");
print("Question: Which genres combine audience satisfaction with meaningful engagement?");
print("==================================================");

const genrePipeline = [
  {
    $match: {
      averageRating: { $type: "number" },
      numVotes: { $type: "number" },
      genres: { $type: "array", $ne: [] }
    }
  },
  { $unwind: "$genres" },
  {
    $group: {
      _id: "$genres",
      titleCount: { $sum: 1 },
      averageRating: { $avg: "$averageRating" },
      averageVotes: { $avg: "$numVotes" },
      totalVotes: { $sum: "$numVotes" },
      ratingVotePoints: {
        $sum: { $multiply: ["$averageRating", "$numVotes"] }
      }
    }
  },
  {
    $project: {
      _id: 0,
      genre: "$_id",
      titleCount: 1,
      averageRating: { $round: ["$averageRating", 2] },
      averageVotes: { $round: ["$averageVotes", 0] },
      totalVotes: 1,
      voteWeightedRating: {
        $round: [{ $divide: ["$ratingVotePoints", "$totalVotes"] }, 2]
      }
    }
  },
  { $match: { titleCount: { $gte: 500 } } },
  { $sort: { averageRating: -1, titleCount: -1 } }
];

printjson(titles.aggregate(genrePipeline).toArray());

print("\nAdditional query — highly rated titles with a meaningful vote base:");
printjson(
  titles.find(
    { averageRating: { $gte: 8 }, numVotes: { $gte: 1000 } },
    { _id: 0, tconst: 1, primaryTitle: 1, titleType: 1, averageRating: 1, numVotes: 1, genres: 1 }
  ).sort({ averageRating: -1, numVotes: -1 }).limit(20).toArray()
);

print("\n==================================================");
print("BUSINESS PROBLEM 2 — FORMAT AND RUNTIME PLANNING");
print("Question: How do movie and TV-series outcomes vary by runtime band?");
print("==================================================");

const runtimePipeline = [
  {
    $match: {
      titleType: { $in: ["movie", "tvSeries"] },
      runtimeCategory: { $exists: true },
      averageRating: { $type: "number" },
      numVotes: { $type: "number" }
    }
  },
  {
    $group: {
      _id: {
        format: "$titleType",
        runtimeBand: "$runtimeCategory"
      },
      titleCount: { $sum: 1 },
      averageRating: { $avg: "$averageRating" },
      averageVotes: { $avg: "$numVotes" },
      highRatedTitles: {
        $sum: { $cond: [{ $gte: ["$averageRating", 8] }, 1, 0] }
      },
      totalVotes: { $sum: "$numVotes" }
    }
  },
  {
    $project: {
      _id: 0,
      format: "$_id.format",
      runtimeBand: "$_id.runtimeBand",
      titleCount: 1,
      averageRating: { $round: ["$averageRating", 2] },
      averageVotes: { $round: ["$averageVotes", 0] },
      highRatedTitles: 1,
      highRatedSharePct: {
        $round: [
          { $multiply: [{ $divide: ["$highRatedTitles", "$titleCount"] }, 100] },
          2
        ]
      },
      totalVotes: 1
    }
  },
  { $sort: { format: 1, averageRating: -1, titleCount: -1 } }
];

printjson(titles.aggregate(runtimePipeline).toArray());

print("\nAdditional query — format-level comparison:");
printjson(
  titles.aggregate([
    {
      $match: {
        titleType: { $in: ["movie", "tvSeries"] },
        averageRating: { $type: "number" },
        numVotes: { $type: "number" }
      }
    },
    {
      $group: {
        _id: "$titleType",
        titleCount: { $sum: 1 },
        averageRating: { $avg: "$averageRating" },
        averageVotes: { $avg: "$numVotes" },
        totalVotes: { $sum: "$numVotes" }
      }
    },
    {
      $project: {
        _id: 0,
        format: "$_id",
        titleCount: 1,
        averageRating: { $round: ["$averageRating", 2] },
        averageVotes: { $round: ["$averageVotes", 0] },
        totalVotes: 1
      }
    },
    { $sort: { averageRating: -1 } }
  ]).toArray()
);

print("\n==================================================");
print("END OF ASSIGNMENT 2 QUERIES");
print("==================================================");
