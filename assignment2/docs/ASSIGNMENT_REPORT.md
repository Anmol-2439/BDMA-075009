# Assignment 2 — Two Business Problems, Analysed With Queries

**Student:** Anmol  
**Roll number:** 075009  
**Course:** Database Management Systems  
**Dataset:** IMDb rated titles — cleaned sample documented as 100,000 titles  
**Technology:** MongoDB aggregation framework

## 1. Introduction

The objective of this assignment is to demonstrate how MongoDB queries and aggregation pipelines can convert structured data into practical business insights. The intended IMDb dataset contains title-level information for movies and television series, including content type, genres, runtime categories, audience ratings and vote counts.

The analysis addresses two business problems relevant to an entertainment platform or content acquisition company: genre portfolio planning and content format/runtime planning.

The intended cleaned dataset is attributed to the [IMDb BDMA project repository](https://github.com/chalischirag/project), with the underlying source from [IMDb Non-Commercial Datasets](https://developer.imdb.com/non-commercial-datasets/).

**Dataset availability limitation:** The source repository's cleaned-data README currently says that `imdb_cleaned.json` is expected to be exported from MongoDB Compass and that the dataset file upload is pending. The actual JSON/ZIP data file is not available in that public folder at the time of writing. The source data dictionary documents the intended 100,000-title collection, but the collection must be obtained from the project owner before this assignment's queries can be executed against the actual data. Accordingly, the reference figures below are not claimed as this student's own execution results.

## 2. Dataset overview

The source project's documentation describes an expected sample of 100,000 rated titles, including 75,257 movies and 24,743 TV series. The data dictionary identifies the fields used here: `titleType`, `genres`, `runtimeCategory`, `averageRating` and `numVotes`.

IMDb ratings are used as a proxy for audience satisfaction, while vote counts are used as a proxy for engagement. Neither measure is equivalent to actual viewing hours, subscriptions, revenue or profit.

## 3. Business Problem 1 — Genre Portfolio Planning

### 3.1 Business problem

An entertainment platform must decide which genres deserve greater attention when acquiring, commissioning or promoting content. Investing only in the most common genres can lead to a crowded catalogue, while selecting genres only on high average ratings can favour categories with very few titles or votes.

### 3.2 Business objective

Identify genres that combine:
- A meaningful number of titles.
- Relatively strong audience ratings.
- Evidence of audience engagement through vote counts.

### 3.3 MongoDB approach

The aggregation pipeline:
1. Filters records with numeric ratings and vote counts and a non-empty genre array.
2. Uses `$unwind` to create one analytical record per title–genre combination.
3. Uses `$group` to calculate title count, average rating, average votes and total votes.
4. Calculates a vote-weighted rating.
5. Excludes genres with fewer than 500 titles to reduce the influence of very small groups.
6. Sorts the remaining genres by average rating.

### 3.4 Reference observations in the source project's saved analysis

The source repository's saved genre analysis reports:
- Documentary: average rating 7.19 across 15,144 title–genre records.
- Biography: average rating 6.92, average votes 6,596, and 2,680 title–genre records.
- History: average rating 6.90, average votes 3,016, and 2,853 title–genre records.
- Sport: average rating 6.78, average votes 3,609, and 1,483 title–genre records.
- Animation: average rating 6.69, average votes 5,279, and 3,846 title–genre records.
- Drama is the largest genre group, with 40,749 title–genre records.

These are reference observations copied from saved outputs in the source project. They must be reproduced by running the supplied pipeline against the actual imported source collection before being presented as the student's own results.

### 3.5 Business recommendation

The platform should maintain broad coverage in established genres such as Drama while testing selective acquisitions in Biography, History, Sport and Animation. Documentary may be suitable for curated discovery campaigns because of its high average rating. Before increasing investment, the company should compare acquisition costs, audience retention and actual viewing data.

### 3.6 Limitations

Genres overlap, so a title can be counted in more than one genre. Average ratings do not measure commercial success. Vote counts are highly skewed and may be affected by title age, popularity and availability. The 500-title threshold is an analytical choice, not a universal rule.

## 4. Business Problem 2 — Content Format and Runtime Planning

### 4.1 Business problem

A content production or acquisition team needs to understand whether audience response differs between movies and TV series and whether certain runtime bands are associated with stronger ratings or engagement.

### 4.2 Business objective

Compare movies and TV series separately across runtime categories using title counts, average ratings, average votes and the share of titles rated at least 8.

### 4.3 MongoDB approach

The aggregation pipeline:
1. Filters to movie and TV-series records with valid ratings and vote counts.
2. Groups records by `titleType` and `runtimeCategory`.
3. Calculates title count, average rating, average votes and total votes.
4. Counts titles with ratings of at least 8.
5. Calculates the percentage of high-rated titles in each format/runtime group.
6. Sorts results by format and average rating.

A second aggregation compares movies and TV series at the overall format level.

### 4.4 Reference observations in the source project's saved analysis

The source repository's saved runtime analysis reports:
- Movies in the 121–180 minute band: 6,940 titles, average rating 6.51, average votes 14,665 and 11.51% rated at least 8.
- TV series in the 40–89 minute band: 5,471 titles, average rating 6.78, average votes 4,211 and 16.29% rated at least 8.
- TV series in the under-40-minute band: 6,453 titles, average rating 6.82 and 19.39% rated at least 8.

These are reference observations from saved outputs in the source project. They must be reproduced by running the supplied pipeline against the actual imported source collection before being presented as the student's own results.

### 4.5 Business recommendation

The company should avoid applying one runtime rule to every format. It can use the 121–180 minute movie band and the 40–89 minute TV-series band as starting points for genre-specific pilots. Shorter series also show a strong average rating in the reference analysis and should not be overlooked. Any production decision should be tested against completion rates, audience retention, budget and platform-specific viewing data.

### 4.6 Limitations

Runtime is missing for a material share of titles, and series runtime may not be directly comparable with movie runtime. Vote counts are not viewing figures. The analysis is descriptive and cannot establish that runtime causes a higher rating.

## 5. Conclusion

The two analyses demonstrate how MongoDB aggregation pipelines can support content portfolio decisions. Genre-level analysis helps identify categories for selective acquisition and promotion, while format/runtime analysis shows why movies and TV series should be evaluated separately.

The findings should be treated as hypotheses for business testing rather than definitive investment decisions. A production company should combine IMDb indicators with its own viewing, retention, cost and revenue data before making large-scale commitments.

## 6. Reproducibility and evidence

The complete runnable queries are in [`scripts/01_business_analysis.js`](../scripts/01_business_analysis.js). The script is read-only and prints the actual outputs returned by MongoDB.

Before execution, obtain the actual `imdb_cleaned.json` export from the source project owner; the public cleaned-data folder currently marks the upload as pending. Then:
1. Import the JSON into `IMDb_BDMA.imdb_cleaned`.
2. Run the script from the repository root.
3. Save the actual terminal output for both business problems.
4. Capture MongoDB Compass screenshots showing the collection document count and aggregation results.
5. Add the screenshots and unedited output files to the `results/` folder.

Do not treat the source repository's reference outputs as proof that the queries have been executed in the student's own environment.
