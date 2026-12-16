# Assignment 2 — Two Business Problems, Analysed With Queries

**Course:** Database Management Systems (DBMS)  
**Student:** Anmol · **Roll number:** 075009  
**Dataset:** IMDb title basics and ratings (100,000-title matched sample)  
**Database:** MongoDB · **Collection:** `imdb_cleaned`

## Objective

Use MongoDB queries and aggregation pipelines to analyse a real-world dataset and answer two business questions:

1. **Genre portfolio planning:** Which genres combine audience satisfaction with meaningful audience engagement?
2. **Content format and runtime planning:** How do audience ratings and engagement differ between movies and TV series across runtime bands?

## Dataset source and attribution

The IMDb dataset is reused from the public FORE BDMA project repository maintained by Chirag Chalisgaonkar:

- [IMDb project repository](https://github.com/chalischirag/project)
- [Cleaned IMDb dataset ZIP](https://github.com/chalischirag/project/tree/main/01_Data/Cleaned_Data)
- [Dataset documentation and data dictionary](https://github.com/chalischirag/project/tree/main/01_Data/Documentation)

The source project describes a matched sample of 100,000 rated IMDb titles, created from IMDb's non-commercial title basics and title ratings datasets. The sample contains 75,257 movies and 24,743 TV series. The original IMDb data source is [IMDb Non-Commercial Datasets](https://developer.imdb.com/non-commercial-datasets/).

This assignment reuses the cleaned dataset and cites its source. It does not claim ownership of the source dataset or the original group project's analysis.

## Repository contents

- `scripts/01_business_analysis.js` — executable MongoDB queries and aggregation pipelines for both business problems.
- `docs/ASSIGNMENT_REPORT.md` — business context, questions, methodology, findings, recommendations and limitations.
- `docs/DATA_DICTIONARY.md` — fields used in the analysis.
- `results/README.md` — how to save actual query outputs and screenshots after execution.

## Setup and execution

### 1. Obtain the dataset

1. Open the [cleaned dataset folder in Chirag's repository](https://github.com/chalischirag/project/tree/main/01_Data/Cleaned_Data).
2. Download `IMDb_BDMA.imdb_cleaned.zip`.
3. Extract the ZIP archive. Locate the JSON file containing the cleaned title documents.
4. In MongoDB Compass, connect to your MongoDB deployment and create database `IMDb_BDMA`.
5. Create collection `imdb_cleaned` and import the extracted JSON file. Select JSON as the file type. Confirm that the imported collection contains approximately 100,000 documents.

### 2. Run the analysis

Open MongoDB Shell (`mongosh`) and run:

```javascript
use IMDb_BDMA
```

Then execute the script from the repository root:

```bash
mongosh "YOUR_MONGODB_CONNECTION_STRING/IMDb_BDMA" --file assignment2/scripts/01_business_analysis.js
```

For a local MongoDB server, the command can be:

```bash
mongosh "mongodb://localhost:27017/IMDb_BDMA" --file assignment2/scripts/01_business_analysis.js
```

The script is read-only: it uses `find()` and `aggregate()` and does not overwrite or delete collections.

### 3. Verify the output

The script prints:
- Dataset counts and field-coverage checks.
- Genre portfolio results, sorted by average rating.
- Movie/TV-series results by runtime category.
- Example title-level queries for highly rated and highly engaged titles.

Save the actual terminal output and MongoDB Compass screenshots in your submission evidence. Do not present an output as executed unless you have run the script against the imported collection. See [results instructions](results/README.md).

## Key interpretation rules

- IMDb average ratings are audience satisfaction proxies, not a measure of revenue or profitability.
- Vote counts are engagement proxies, not actual viewership.
- A title may belong to multiple genres, so genre counts overlap.
- Runtime bands are descriptive categories; they are not production rules.
- Results are observational and do not prove that genre or runtime causes higher ratings.

## Academic integrity and AI-use disclosure

AI assistance was used to structure and explain the MongoDB analysis. The dataset is attributed to the source repository and IMDb. The student should personally execute the pipelines, inspect the returned records, capture evidence and be prepared to explain each stage and business recommendation.
