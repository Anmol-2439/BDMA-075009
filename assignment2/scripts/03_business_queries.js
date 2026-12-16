// Run: mongosh dbms_assignment2 assignment2/scripts/03_business_queries.js
// One document = one product line on one invoice. Currency = GBP.
// Date range: [2010-12-01, 2011-12-10), with end exclusive.

const c = db.retail_lines;
const start = ISODate("2010-12-01T00:00:00Z");
const end = ISODate("2011-12-10T00:00:00Z");

print("\n========== PROFILE ==========");
print("Clean collection documents: " + c.countDocuments({}));
print("Flagged cancellation/return lines: " + c.countDocuments({ isCancellation: true }));
printjson(c.aggregate([
  { $group: { _id: null, minDate: { $min: "$invoiceDate" }, maxDate: { $max: "$invoiceDate" } } }
]).toArray());

// PROBLEM 1 — geographic sales performance.
// Population: positive quantity, positive unit price, not flagged, known country.
// Revenue share numerator = country's eligible GBP revenue.
// Revenue share denominator = total eligible GBP revenue across known countries.
const eligibleSales = {
  invoiceDate: { $gte: start, $lt: end },
  quantity: { $gt: 0 },
  unitPrice: { $gt: 0 },
  isCancellation: false,
  country: { $ne: "UNKNOWN" }
};

const countryRevenue = [
  { $match: eligibleSales },
  { $set: { lineRevenueGBP: { $multiply: ["$quantity", "$unitPrice"] } } },
  { $group: {
      _id: "$country",
      salesLines: { $sum: 1 },
      invoiceIds: { $addToSet: "$invoiceNo" },
      revenueGBP: { $sum: "$lineRevenueGBP" }
  }},
  { $set: { invoiceCount: { $size: "$invoiceIds" } } },
  { $project: {
      _id: 0, country: "$_id", salesLines: 1, invoiceCount: 1,
      revenueGBP: { $round: ["$revenueGBP", 2] }
  }},
  { $sort: { revenueGBP: -1 } },
  { $limit: 15 }
];

print("\n========== PROBLEM 1A: TOP COUNTRIES BY REVENUE ==========");
const problem1A = c.aggregate(countryRevenue, { allowDiskUse: true }).toArray();
printjson(problem1A);

const totalSales = c.aggregate([
  { $match: eligibleSales },
  { $group: {
      _id: null,
      totalRevenueGBP: { $sum: { $multiply: ["$quantity", "$unitPrice"] } },
      salesLines: { $sum: 1 }
  }},
  { $project: {
      _id: 0, totalRevenueGBP: { $round: ["$totalRevenueGBP", 2] }, salesLines: 1
  }}
], { allowDiskUse: true }).toArray();

print("\n========== PROBLEM 1B: TOTAL REVENUE DENOMINATOR ==========");
printjson(totalSales);

const revenueShare = [
  { $match: eligibleSales },
  { $set: { lineRevenueGBP: { $multiply: ["$quantity", "$unitPrice"] } } },
  { $group: { _id: "$country", revenueGBP: { $sum: "$lineRevenueGBP" } } },
  { $group: {
      _id: null,
      totalRevenueGBP: { $sum: "$revenueGBP" },
      countries: { $push: { country: "$_id", revenueGBP: "$revenueGBP" } }
  }},
  { $unwind: "$countries" },
  { $project: {
      _id: 0,
      country: "$countries.country",
      revenueGBP: { $round: ["$countries.revenueGBP", 2] },
      revenueSharePct: {
        $round: [{
          $multiply: [{
            $divide: ["$countries.revenueGBP", "$totalRevenueGBP"]
          }, 100]
        }, 2]
      }
  }},
  { $sort: { revenueGBP: -1 } },
  { $limit: 15 }
];

print("\n========== PROBLEM 1C: REVENUE SHARE ==========");
const problem1C = c.aggregate(revenueShare, { allowDiskUse: true }).toArray();
printjson(problem1C);

const countryReconciliation = c.aggregate([
  { $match: eligibleSales },
  { $group: {
      _id: "$country",
      lines: { $sum: 1 },
      revenueGBP: { $sum: { $multiply: ["$quantity", "$unitPrice"] } }
  }},
  { $group: {
      _id: null,
      countryGroupedLines: { $sum: "$lines" },
      countryGroupedRevenueGBP: { $sum: "$revenueGBP" }
  }},
  { $project: {
      _id: 0,
      countryGroupedLines: 1,
      countryGroupedRevenueGBP: { $round: ["$countryGroupedRevenueGBP", 2] }
  }}
], { allowDiskUse: true }).toArray();

print("\n========== PROBLEM 1 RECONCILIATION ==========");
printjson({ globalTotal: totalSales, groupedByCountry: countryReconciliation });

// PROBLEM 2 — cancellation/return-line exposure.
// Numerator = isCancellation true; denominator = all invoice-line docs in group.
// This is a line-based proxy, not an invoice-level probability or monetary loss.
function ratePipeline(groupField, minLines, limit) {
  const groupStage = {
    _id: groupField,
    totalLines: { $sum: 1 },
    flaggedLines: { $sum: { $cond: ["$isCancellation", 1, 0] } }
  };
  if (groupField === "$stockCode") groupStage.description = { $first: "$description" };
  return [
    { $match: { invoiceDate: { $gte: start, $lt: end } } },
    { $group: groupStage },
    { $match: { totalLines: { $gte: minLines } } },
    { $set: {
        flaggedLineRatePct: {
          $multiply: [{ $divide: ["$flaggedLines", "$totalLines"] }, 100]
        }
    }},
    { $project: {
        _id: 0, group: "$_id", description: 1, totalLines: 1, flaggedLines: 1,
        flaggedLineRatePct: { $round: ["$flaggedLineRatePct", 2] }
    }},
    { $sort: { flaggedLineRatePct: -1, totalLines: -1 } },
    { $limit: limit }
  ];
}

print("\n========== PROBLEM 2A: PRODUCTS AT 100-LINE FLOOR ==========");
const problem2A = c.aggregate(ratePipeline("$stockCode", 100, 20), { allowDiskUse: true }).toArray();
printjson(problem2A);

print("\n========== PROBLEM 2B: COUNTRIES AT 100-LINE FLOOR ==========");
const problem2B = c.aggregate(ratePipeline("$country", 100, 20), { allowDiskUse: true }).toArray();
printjson(problem2B);

print("\n========== THRESHOLD SENSITIVITY — PRODUCTS ==========");
const productSensitivity = {};
for (const floor of [50, 100, 200]) {
  print("Minimum product lines = " + floor);
  productSensitivity[floor] = c.aggregate(ratePipeline("$stockCode", floor, 10), { allowDiskUse: true }).toArray();
  printjson(productSensitivity[floor]);
}

print("\n========== THRESHOLD SENSITIVITY — COUNTRIES ==========");
const countrySensitivity = {};
for (const floor of [50, 100, 200]) {
  print("Minimum country lines = " + floor);
  countrySensitivity[floor] = c.aggregate(ratePipeline("$country", floor, 10), { allowDiskUse: true }).toArray();
  printjson(countrySensitivity[floor]);
}

// Full collection reconciliation: each document belongs to one country group.
const allCountryLines = c.aggregate([
  { $group: { _id: "$country", totalLines: { $sum: 1 } } },
  { $group: { _id: null, sumOfCountryLines: { $sum: "$totalLines" } } }
]).toArray();

print("\n========== FULL COLLECTION RECONCILIATION ==========");
printjson({ collectionCount: c.countDocuments({}), sumOfCountryLines: allCountryLines });

// Rate sanity check.
function countInvalidRateGroups(groupField) {
  return c.aggregate([
    { $group: {
        _id: groupField,
        totalLines: { $sum: 1 },
        flaggedLines: { $sum: { $cond: ["$isCancellation", 1, 0] } }
    }},
    { $match: { $expr: { $gt: ["$flaggedLines", "$totalLines"] } } },
    { $count: "invalidGroups" }
  ]).toArray();
}

print("\n========== RATE SANITY CHECK ==========");
const rateSanity = {
  productGroupsWithFlaggedLinesAboveTotal: countInvalidRateGroups("$stockCode"),
  countryGroupsWithFlaggedLinesAboveTotal: countInvalidRateGroups("$country")
};
printjson(rateSanity);

// Explain statistics depend on MongoDB version, hardware and index state.
print("\n========== EXPLAIN EXECUTION STATS — PROBLEM 1 ==========");
printjson(c.explain("executionStats").aggregate(countryRevenue, { allowDiskUse: true }));


const resultBundle = {
  mongoVersion: db.version(),
  profile: {
    collectionCount: c.countDocuments({}),
    flaggedLineCount: c.countDocuments({ isCancellation: true })
  },
  problem1A,
  problem1B: totalSales,
  problem1C,
  problem2A,
  problem2B,
  productSensitivity,
  countrySensitivity,
  countryReconciliation,
  fullLineReconciliation: {
    collectionCount: c.countDocuments({}),
    sumOfCountryLines: allCountryLines
  },
  rateSanity
};
print("ASSIGNMENT2_RESULTS_JSON:" + JSON.stringify(resultBundle));
