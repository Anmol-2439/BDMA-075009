# Assignment 2 — Two Business Problems, Analysed With Queries

**Course:** Database Management Systems (DBMS)  
**Student:** Anmol · **Roll number:** 075009  
**Dataset:** IMDb rated titles — cleaned 100,000-title sample  
**Database:** MongoDB · **Collection:** `imdb_cleaned`

## Objective

Use MongoDB queries and aggregation pipelines to answer two business questions:

1. **Genre portfolio planning:** Which genres combine audience satisfaction with meaningful audience engagement?
2. **Content format and runtime planning:** How do audience ratings and engagement differ between movies and TV series across runtime bands?

## Dataset source and availability

The intended dataset is the cleaned IMDb collection from [Chirag's public BDMA project repository](https://github.com/chalischirag/project). The source data dictionary describes 100,000 rated titles and fields used in this assignment. The original data source is [IMDb Non-Commercial Datasets](https://developer.imdb.com/non-commercial-datasets/).

**Important availability note:** At the time this assignment was prepared, Chirag's `01_Data/Cleaned_Data/README.md` says that `imdb_cleaned.json` is expected to be exported from MongoDB Compass and that the dataset file upload is pending. The actual JSON/ZIP dataset is not present in that repository folder. Therefore, do not claim that this repository contains the dataset or that these pipelines have already been executed against it. Obtain the actual `imdb_cleaned.json` export from the source project owner, or use the exact cleaned collection exported from that project.

Source documentation:
- [IMDb project repository](https://github.com/chalischirag/project)
- [Cleaned data folder and availability note](https://github.com/chalischirag/project/tree/main/01_Data/Cleaned_Data)
- [Source data dictionary](https://github.com/chalischirag/project/blob/main/01_Data/Documentation/Data_Dictionary.md)
- [IMDb Non-Commercial Datasets](https://developer.imdb.com/non-commercial-datasets/)

## Repository contents

- `scripts/01_business_analysis.js` — executable MongoDB queries and aggregation pipelines for both business problems.
- `docs/ASSIGNMENT_REPORT.md` — business context, questions, methodology, reference findings, recommendations and limitations.
- `docs/DATA_DICTIONARY.md` — fields used in the analysis.
- `results/README.md` — instructions for saving genuine query outputs and screenshots after execution.

## Setup and execution

### 1. Obtain the source data

Obtain the cleaned JSON export named `imdb_cleaned.json` from Chirag's project owner. The public repository currently documents the expected export but does not contain the data file. Do not substitute a different dataset without updating the attribution and report.

### 2. Import into MongoDB Compass

1. Open MongoDB Compass and connect to your MongoDB deployment.
2. Create database `IMDb_BDMA`.
3. Create collection `imdb_cleaned`.
4. Open the collection and choose **Add Data → Import JSON or CSV file**.
5. Select `imdb_cleaned.json` and import it as JSON.
6. Confirm the collection count and check that fields include `titleType`, `genres`, `runtimeCategory`, `averageRating` and `numVotes`.

### 3. Run the analysis

Open MongoDB Shell (`mongosh`) and run:

```javascript
use IMDb_BDMA
```

Then execute from the repository root:

```bash
mongosh "mongodb://localhost:27017/IMDb_BDMA" --file assignment2/scripts/01_business_analysis.js
```

For MongoDB Atlas, replace the local connection string with your own connection string.

The script is read-only: it uses count, find and aggregate operations and does not overwrite or delete collections.

### 4. Verify and save evidence

The script prints dataset counts, genre portfolio results, movie/TV-series results by runtime category and title-level examples. Save the actual terminal output and MongoDB Compass screenshots in `assignment2/results/`. Do not mark the assignment as fully executed until these checks have been completed.

## Interpretation rules

- IMDb average ratings are audience-satisfaction proxies, not measures of revenue or profitability.
- Vote counts are engagement proxies, not actual viewership.
- Genres overlap, so a title can be counted in more than one genre.
- Runtime bands are descriptive categories, not production rules.
- Results are observational and do not prove that genre or runtime causes higher ratings.

## Academic integrity and AI-use disclosure

AI assistance was used to structure and explain the MongoDB analysis. The dataset is attributed to the source project and IMDb. The student must obtain the source export, execute the pipelines, inspect the returned records, capture evidence and be prepared to explain each stage and recommendation.
