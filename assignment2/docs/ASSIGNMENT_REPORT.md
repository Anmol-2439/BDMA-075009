# Assignment 2 — Two Business Problems, Analysed With Queries

**Student:** Anmol | **Roll number:** 075009  
**Dataset:** IMDb movies and TV series  
**Database:** `IMDb_BDMA` | **Collection:** `imdb_cleaned`

## 1. Objective and business context

This assignment demonstrates how MongoDB queries and aggregation pipelines can convert a real-world dataset into evidence for business decisions. The analysis is framed for an entertainment platform or content-acquisition business deciding what kinds of content to acquire, commission, promote and position.

Two distinct business problems are examined:
1. Genre portfolio planning.
2. Content format and runtime planning.

IMDb ratings are used as a proxy for audience satisfaction and vote counts as a proxy for engagement. IMDb votes are not equivalent to actual viewing, subscriptions, revenue or profitability.

## 2. Dataset, provenance and scope

The uploaded cleaned JSON export is based on IMDb's non-commercial title datasets, specifically title basics and title ratings, joined using `tconst`. The working dataset is documented in [Chirag Chalisgaonkar's IMDb project](https://github.com/chalischirag/project); the original source is [IMDb Non-Commercial Datasets](https://developer.imdb.com/non-commercial-datasets/).

- **Records:** 100,000
- **Movies:** 75,257
- **TV series:** 24,743
- **Unit of analysis:** one rated movie or TV-series title
- **Logical key:** `tconst`, the IMDb title identifier
- **Source snapshot / extraction date:** not documented; the analysis is cross-sectional and does not claim to represent a specific current period.
- **Population covered:** the 100,000 sampled rated movie and TV-series records in this file, not the complete IMDb catalogue.

The uploaded JSON was directly inspected. Its observed profile and data-quality checks are recorded in [VERIFIED_RESULTS.md](../results/VERIFIED_RESULTS.md). The source data is not copied into this repository; see the import instructions in the assignment README.

## 3. Data dictionary and preparation

| Field | Meaning | Analytical use |
|---|---|---|
| `tconst` | Unique IMDb title identifier | Record key |
| `titleType` | Movie or TV series | Format segmentation |
| `primaryTitle` | Display title | Identification |
| `originalTitle` | Original-language title | Context |
| `startYear` | Release/start year | Optional time segmentation |
| `endYear` | End year where available | Series context |
| `runtimeMinutes` | Runtime in minutes, when available | Runtime analysis |
| `genres` | Array of one or more genre labels | Genre analysis |
| `averageRating` | IMDb rating on a 1–10 scale | Satisfaction proxy |
| `numVotes` | Number of IMDb votes | Engagement proxy |
| `runtimeCategory` | Derived runtime band | Runtime grouping |

The cleaned dataset standardises year/runtime/adult fields and ratings as numeric values, stores genres as arrays, and provides a derived runtime category. Missing values are retained as unknown/null rather than imputed. The documented runtime bands are under 40, 40–89, 90–120, 121–180, 181–300, extended above 300, and unknown.

## 4. Business Problem 1 — Genre portfolio planning

### Business question
For a content-acquisition or streaming-platform manager, which genres combine audience satisfaction with meaningful audience engagement and therefore deserve further acquisition or promotion tests?

### Stakeholder and decision
- **Stakeholder:** Head of Content Acquisition / Portfolio Strategy.
- **Decision:** Identify genres for continued investment, selective pilots or additional discovery campaigns.
- **Population:** all sampled movie and TV-series records with a valid numeric rating, positive vote count and at least one genre; a multi-genre title contributes to each listed genre.
- **Period:** cross-sectional 100,000-title sample; source snapshot/extraction date is undocumented. No current-year or trend claim is made.
- **Metrics:** title count (titles per genre), average rating (1–10 points), average votes (votes/title), total votes (votes) and vote-weighted rating (1–10 points).

### Method
The aggregation filters to numeric ratings, positive vote counts and a non-empty genre array. It then unwinds genres so a multi-genre title contributes to each applicable genre, groups by genre and calculates volume and engagement/satisfaction metrics.

The pipeline applies a minimum of 500 titles per genre before displaying the group. This is an exploratory stability screen, not a universal statistical rule. A multi-genre title is counted once in each genre, so genre title counts overlap and must not be added to estimate unique titles. Vote-weighted rating is calculated as:

`sum(averageRating × numVotes) / sum(numVotes)`

Average votes is the arithmetic mean of `numVotes` across titles in the group; total votes is the sum. The vote-weighted rating is a weighted descriptive metric, not an independent satisfaction measure.

This gives more weight to titles with more votes; it should be read alongside the unweighted average because highly popular titles can dominate a weighted measure.

### Findings from the uploaded JSON

| Genre | Titles | Average rating | Average votes | Vote-weighted rating | Opportunity flag |
|---|---:|---:|---:|---:|---|
| Biography | 2,680 | 6.92 | 6,596 | 7.38 | Yes |
| History | 2,853 | 6.90 | 3,016 | 7.24 | Yes |
| Sport | 1,483 | 6.78 | 3,609 | 7.09 | Yes |
| Animation | 3,846 | 6.69 | 5,279 | 7.50 | Yes |
| Documentary | 15,144 | 7.19 | 328 | 7.21 | No — exceeds volume ceiling and has lower mean votes |
| Drama | 40,749 | 6.31 | 4,061 | 7.37 | No — mature/high-volume category |

The opportunity flag is defined as 500–10,000 titles, average rating >= 6.5 and average votes >= 3,000. These values were independently calculated from the uploaded JSON using the same grouping and metric definitions as the MongoDB pipeline. They are not represented as output captured from a MongoDB shell execution.

### Business interpretation and recommendation
Drama has the largest representation, making it a core portfolio category. Biography, History, Sport and Animation meet the exploratory screen and merit further testing. Documentary has the highest unweighted mean rating among the listed high-volume genres, but its mean vote count is comparatively low; it is better treated as a discovery/curation hypothesis than an automatic acquisition winner.

**Recommendation:** maintain core genre coverage, then run limited acquisition or promotion pilots in Biography, History, Sport and Animation. Test Documentary discovery campaigns. Evaluate pilots using actual starts, completion rates, repeat viewing, subscriber retention and cost per acquired viewer before increasing spend.

### Limitations
Genres overlap, so genre title counts are not mutually exclusive. Mean votes are skewed by highly popular titles. Ratings are observational and do not establish that genre caused satisfaction. The 500-title threshold is a screening choice, not a formal significance test.

## 5. Business Problem 2 — Format and runtime planning

### Business question
For a production or commissioning manager, how do movie and TV-series ratings and engagement vary across runtime bands, and which format/runtime combinations should be considered for further testing?

### Stakeholder and decision
- **Stakeholder:** Content Production / Commissioning Head.
- **Decision:** Inform runtime and format hypotheses used in future production briefs and commissioning pilots.
- **Population:** sampled movie and TV-series records with numeric ratings from 0–10 and non-negative vote counts; runtime bands include an Unknown group where runtime category is missing.
- **Period:** the same cross-sectional sample; source snapshot/extraction date is undocumented. `startYear` is a title release/start year, not the date the record was observed.
- **Metrics:** title count (titles), average rating (1–10 points), average votes (votes/title), high-rated title count (titles with rating >= 8.0), high-rated share (percent of titles in the same group) and total votes (votes).

### Method
The pipeline filters to movies and TV series with numeric ratings and vote counts. It groups by both `titleType` and `runtimeCategory`, then calculates:
- title count;
- average rating;
- average votes;
- count of titles with rating >= 8.0;
- high-rated share (high-rated titles divided by titles in the group, multiplied by 100);
- total votes.

Separating movies from series avoids comparing unlike formats as if their runtimes had identical meanings. The 8.0 threshold is a descriptive cut-off, not a claim that all titles above it are commercially successful. High-rated share is `highRatedTitles / titleCount × 100`; the denominator is the titles in the same format/runtime group that pass the rating and vote filters.

### Findings from the uploaded JSON

| Format | Runtime band | Titles | Average rating | Average votes | High-rated share |
|---|---|---:|---:|---:|---:|
| Movie | 121–180 minutes | 6,940 | 6.51 | 14,665 | 11.51% |
| Movie | 90–120 minutes | 32,015 | 6.07 | 4,546 | 5.67% |
| TV series | 40–89 minutes | 5,471 | 6.78 | 4,211 | 16.29% |
| TV series | Under 40 minutes | 6,453 | 6.82 | 2,039 | 19.39% |

The overall format comparison is:

| Format | Titles | Average rating | Average votes | High-rated share |
|---|---:|---:|---:|---:|
| Movie | 75,257 | 6.14 | 3,630 | 8.58% |
| TV series | 24,743 | 6.77 | 1,575 | 20.18% |

These figures were independently calculated from the uploaded JSON using the same groupings and metric definitions as the MongoDB pipelines. They are not represented as output captured from a MongoDB shell execution. See [VERIFIED_RESULTS.md](../results/VERIFIED_RESULTS.md) for the data-quality profile and additional details.

### Business interpretation and recommendation
The observed results suggest that longer movies and mid-length series can both perform reasonably on satisfaction and engagement proxies, but the metrics are not directly interchangeable. The overall series group has a higher average rating and high-rated share, while movies have higher average votes. This does not mean every movie should be 121–180 minutes or every series should be 40–89 minutes. Genre, release year, franchise strength and target audience can materially affect outcomes.

**Recommendation:** use these runtime bands as starting hypotheses for genre-specific production pilots, not fixed rules. Compare pilot titles against matched genre/format benchmarks and measure actual viewing completion, abandonment, repeat viewing, retention and production cost.

### Limitations
Runtime is missing for a material share of records. Runtime semantics may differ for TV series (for example, episode length versus title-level representation). Votes are not viewing minutes or revenue. The analysis is observational and cannot establish that runtime causes higher ratings or engagement.

## 6. MongoDB implementation

The runnable script is `scripts/01_business_analysis.js`. It:
1. Prints total record count and counts by format.
2. Reports missing runtime and genre fields.
3. Checks duplicate identifiers and selected field validity/types.
4. Executes the genre portfolio aggregation.
5. Lists highly rated titles with at least 1,000 votes as a drill-down.
6. Executes the format/runtime aggregation.
7. Prints a format-level comparison for reconciliation.

The script is read-only; it does not insert, update or delete records.

Run from the repository root after importing the JSON:

```bash
mongosh "$MONGODB_URI/IMDb_BDMA" --file assignment2/scripts/01_business_analysis.js
```

The independent calculations in this report are a cross-check against the uploaded source file. The student must run the MongoDB script against the imported collection, save the actual terminal output and screenshots, and reconcile any differences before final submission.

## 7. Overall conclusion

MongoDB aggregation can support content portfolio decisions by combining title volume, ratings and engagement indicators. The genre analysis identifies categories for controlled acquisition/discovery tests, while the runtime analysis offers format-specific hypotheses. These findings should guide experiments, not replace commercial judgement. Before committing substantial acquisition or production budgets, the business should validate hypotheses using actual viewing, completion, retention, cost and revenue data.

## 8. References

1. IMDb, [Non-Commercial Datasets](https://developer.imdb.com/non-commercial-datasets/). Required acknowledgement: “Information courtesy of IMDb (https://www.imdb.com). Used with permission.”
2. IMDb, [Title basics TSV](https://datasets.imdbws.com/title.basics.tsv.gz).
3. IMDb, [Title ratings TSV](https://datasets.imdbws.com/title.ratings.tsv.gz).
4. Chalisgaonkar, C., [IMDb Strategic Entertainment Portfolio Analytics project repository](https://github.com/chalischirag/project), including dataset documentation and exploratory analysis.

**Academic integrity note:** the dataset and source-project documentation are attributed. AI assistance was used to structure and review the analysis and query documentation. The student should execute and understand the MongoDB pipelines and disclose this assistance in accordance with course policy.
