// Assignment 2 — IMDb business analysis and data-quality checks
// Database: IMDb_BDMA | Collection: imdb_cleaned
// Run from repository root:
// mongosh "mongodb://localhost:27017/IMDb_BDMA" --file assignment2/scripts/01_business_analysis.js
// To save output:
// mongosh "mongodb://localhost:27017/IMDb_BDMA" --file assignment2/scripts/01_business_analysis.js | tee assignment2/results/execution_output.txt
//
// READ-ONLY: this script does not insert, update, delete, or write collections.

const titles = db.getCollection("imdb_cleaned");

function section(name) {
  print("\n" + "=".repeat(72));
  print(name);
  print("=".repeat(72));
}
function showCount(label, filter) {
  print(label + ": " + titles.countDocuments(filter));
}

section("DATASET PROFILE");
showCount("Total documents", {});
showCount("Movies", { titleType: "movie" });
showCount("TV series", { titleType: "tvSeries" });
showCount("Missing tconst", { $or: [{ tconst: { $exists: false } }, { tconst: null }, { tconst: "" }] });
showCount("Missing runtimeMinutes (null or absent)", { runtimeMinutes: null });
showCount("Runtime field absent", { runtimeMinutes: { $exists: false } });
showCount("Missing genres (null or absent)", { genres: null });
showCount("Genres field absent", { genres: { $exists: false } });
showCount("Missing startYear (null or absent)", { startYear: null });
showCount("Missing endYear (null or absent)", { endYear: null });
showCount("Non-positive runtimeMinutes", { runtimeMinutes: { $lte: 0 } });
showCount("Invalid isAdult values (not 0 or 1)", { isAdult: { $nin: [0, 1] } });
showCount("Empty genre arrays", { genres: { $type: "array" }, "genres.0": { $exists: false } });
showCount("Ratings outside 0–10", { $or: [{ averageRating: { $lt: 0 } }, { averageRating: { $gt: 10 } }] });
showCount("Negative vote counts", { numVotes: { $lt: 0 } });
showCount("Unsupported title types", { titleType: { $nin: ["movie", "tvSeries"] } });
showCount("Genres stored as a non-array, non-null value", {
  $and: [{ genres: { $exists: true, $ne: null } }, { $expr: { $ne: [{ $type: "$genres" }, "array"] } }]
});

print("\nDuplicate tconst keys (expected 0):");
printjson(titles.aggregate([
  { $match: { tconst: { $type: "string" } } },
  { $group: { _id: "$tconst", copies: { $sum: 1 } } },
  { $match: { copies: { $gt: 1 } } },
  { $count: "duplicateKeys" }
]).toArray());

print("\nField BSON type profile:");
printjson(titles.aggregate([
  { $project: {
    ratingType: { $type: "$averageRating" },
    votesType: { $type: "$numVotes" },
    runtimeType: { $type: "$runtimeMinutes" },
    yearType: { $type: "$startYear" },
    genresType: { $type: "$genres" }
  }},
  { $group: {
    _id: {
      rating: "$ratingType", votes: "$votesType", runtime: "$runtimeType",
      year: "$yearType", genres: "$genresType"
    },
    documents: { $sum: 1 }
  }},
  { $sort: { documents: -1 } },
  { $limit: 20 }
]).toArray());

section("BUSINESS PROBLEM 1 — GENRE PORTFOLIO PLANNING");
print("Decision: which genres merit continued investment, selective acquisition pilots, or discovery campaigns?");
print("Metrics: title count, mean rating, mean votes, total votes, and vote-weighted rating.");
print("A genre is flagged as a screening opportunity only when 500–10,000 titles, mean rating >= 6.5, and mean votes >= 3,000. These are exploratory thresholds, not statistical significance tests.");

const genrePipeline = [
  { $match: {
    averageRating: { $type: "number", $gte: 0, $lte: 10 },
    numVotes: { $type: "number", $gt: 0 },
    genres: { $type: "array", $ne: [] }
  }},
  { $unwind: "$genres" },
  { $group: {
    _id: "$genres",
    titleCount: { $sum: 1 },
    averageRating: { $avg: "$averageRating" },
    averageVotes: { $avg: "$numVotes" },
    totalVotes: { $sum: "$numVotes" },
    ratingVotePoints: { $sum: { $multiply: ["$averageRating", "$numVotes"] } }
  }},
  { $project: {
    _id: 0,
    genre: "$_id",
    titleCount: 1,
    averageRating: { $round: ["$averageRating", 2] },
    averageVotes: { $round: ["$averageVotes", 0] },
    totalVotes: 1,
    voteWeightedRating: { $round: [{ $divide: ["$ratingVotePoints", "$totalVotes"] }, 2] }
  }},
  { $addFields: {
    strategicOpportunity: { $and: [
      { $gte: ["$titleCount", 500] },
      { $lte: ["$titleCount", 10000] },
      { $gte: ["$averageRating", 6.5] },
      { $gte: ["$averageVotes", 3000] }
    ]}
  }},
  { $match: { titleCount: { $gte: 500 } } },
  { $sort: { strategicOpportunity: -1, averageRating: -1, titleCount: -1 } }
];

print("\nGenre portfolio aggregation output:");
printjson(titles.aggregate(genrePipeline, { allowDiskUse: true }).toArray());

print("\nTop 20 highly rated titles with at least 1,000 votes (drill-down):");
printjson(titles.find(
  { averageRating: { $gte: 8 }, numVotes: { $gte: 1000 } },
  { _id: 0, tconst: 1, primaryTitle: 1, titleType: 1, averageRating: 1, numVotes: 1, genres: 1 }
).sort({ averageRating: -1, numVotes: -1 }).limit(20).toArray());

section("BUSINESS PROBLEM 2 — MOVIE / SERIES FORMAT AND RUNTIME PLANNING");
print("Decision: which format/runtime combinations should be tested in commissioning and production pilots?");
print("High-rated share = titles with IMDb rating >= 8.0 divided by all titles in that format/runtime group.");

const runtimePipeline = [
  { $match: {
    titleType: { $in: ["movie", "tvSeries"] },
    averageRating: { $type: "number", $gte: 0, $lte: 10 },
    numVotes: { $type: "number", $gte: 0 }
  }},
  { $group: {
    _id: {
      format: "$titleType",
      runtimeBand: { $ifNull: ["$runtimeCategory", "Unknown"] }
    },
    titleCount: { $sum: 1 },
    averageRating: { $avg: "$averageRating" },
    averageVotes: { $avg: "$numVotes" },
    highRatedTitles: { $sum: { $cond: [{ $gte: ["$averageRating", 8] }, 1, 0] } },
    totalVotes: { $sum: "$numVotes" }
  }},
  { $project: {
    _id: 0,
    format: "$_id.format",
    runtimeBand: "$_id.runtimeBand",
    titleCount: 1,
    averageRating: { $round: ["$averageRating", 2] },
    averageVotes: { $round: ["$averageVotes", 0] },
    highRatedTitles: 1,
    highRatedSharePct: { $round: [{ $multiply: [{ $divide: ["$highRatedTitles", "$titleCount"] }, 100] }, 2] },
    totalVotes: 1
  }},
  { $sort: { format: 1, averageRating: -1, titleCount: -1 } }
];

print("\nFormat/runtime aggregation output:");
printjson(titles.aggregate(runtimePipeline, { allowDiskUse: true }).toArray());

print("\nFormat-level reconciliation:");
printjson(titles.aggregate([
  { $match: {
    titleType: { $in: ["movie", "tvSeries"] },
    averageRating: { $type: "number", $gte: 0, $lte: 10 },
    numVotes: { $type: "number", $gte: 0 }
  }},
  { $group: {
    _id: "$titleType",
    titleCount: { $sum: 1 },
    averageRating: { $avg: "$averageRating" },
    averageVotes: { $avg: "$numVotes" },
    totalVotes: { $sum: "$numVotes" },
    highRatedTitles: { $sum: { $cond: [{ $gte: ["$averageRating", 8] }, 1, 0] } }
  }},
  { $project: {
    _id: 0,
    format: "$_id",
    titleCount: 1,
    averageRating: { $round: ["$averageRating", 2] },
    averageVotes: { $round: ["$averageVotes", 0] },
    totalVotes: 1,
    highRatedSharePct: { $round: [{ $multiply: [{ $divide: ["$highRatedTitles", "$titleCount"] }, 100] }, 2] }
  }},
  { $sort: { format: 1 } }
]).toArray());

section("END — ASSIGNMENT 2");
print("Save this complete terminal output as assignment2/results/execution_output.txt.");
print("Compare the locally executed results with results/REFERENCE_RESULTS.md; explain any difference.");
