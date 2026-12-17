# Assignment 2 — IMDb Business Analysis

**Student:** Anmol | **Roll no.:** 075009  
**Course:** Database Management Systems / BDMA  
**Marks:** 15 (individual)

This assignment uses IMDb movie and TV-series metadata to answer two distinct business questions with MongoDB queries and aggregation pipelines.

## Dataset and provenance

- **Upstream dataset repository:** [Chirag Chalisgaonkar — IMDb project](https://github.com/chalischirag/project)
- **Dataset file:** [IMDb_BDMA.imdb_cleaned.zip](https://github.com/chalischirag/project/blob/main/01_Data/Cleaned_Data/IMDb_BDMA.imdb_cleaned.zip)
- **Original source:** [IMDb Non-Commercial Datasets](https://developer.imdb.com/non-commercial-datasets/), specifically `title.basics` and `title.ratings`, joined by `tconst`.
- **Unit of observation:** one rated movie or TV-series title.
- **Upstream sample profile:** 100,000 matched titles (75,257 movies; 24,743 TV series), selected with seed 42 according to the source project's documentation.
- **Snapshot date:** not recorded by the upstream project.

**Important provenance check:** the cleaned-data folder in the source repository contains a ZIP file, but its accompanying README still says “Dataset file upload pending.” Inspect the ZIP after downloading and confirm it contains the cleaned JSON export before importing. If it does not, request the export from the source-repository owner. Do not substitute fabricated data or claim that the full 100,000-row dataset was imported.

IMDb's non-commercial datasets are subject to IMDb's current terms and the licence/notice supplied with the files. Use only for permitted non-commercial academic analysis, retain required IMDb attribution, and do not republish the source dataset. The dataset is not included in this repository.

## Business problems

1. **Genre portfolio planning:** compare genre volume, average rating, average votes, total votes and vote-weighted rating. An exploratory opportunity flag uses 500–10,000 titles, average rating >= 6.5 and average votes >= 3,000.
2. **Format and runtime planning:** compare movie and TV-series performance across runtime bands using title count, average rating, average votes, high-rated count/share and total votes.

Each problem names a stakeholder and decision in [the assignment report](docs/ASSIGNMENT_REPORT.md).

## Files

- `scripts/01_business_analysis.js` — read-only data-quality checks and both MongoDB analyses.
- `docs/ASSIGNMENT_REPORT.md` — problem statements, methods, results interpretation, recommendations and limitations.
- `docs/DATA_DICTIONARY.md` — source, field meanings, types, units and missing-value treatment.
- `results/REFERENCE_RESULTS.md` — clearly labelled reference results from the upstream project.
- `results/REFERENCE_BP01_genre_output.json` — upstream genre output excerpt.
- `results/REFERENCE_BP02_runtime_output.json` — upstream runtime output.
- `results/README.md` — import, execution and evidence checklist.

## Import and run

1. Download the ZIP from the source repository and inspect its contents.
2. Extract the cleaned JSON file.
3. In MongoDB Compass, create/select database `IMDb_BDMA`, collection `imdb_cleaned`, and import the JSON file. Preserve numeric fields as numbers and `genres` as an array.
4. Confirm the document count and field types using the profile/validation section of the script.
5. From this repository's root, run:

```bash
mongosh "mongodb://localhost:27017/IMDb_BDMA" --file assignment2/scripts/01_business_analysis.js | tee assignment2/results/execution_output.txt
```

For Atlas, replace the local connection string with your own Atlas URI. Never commit the URI or credentials.

The script is read-only: it does not create, update or delete collections. It runs the data-quality checks, BP01, BP02 and a format-level reconciliation. The reference outputs are not represented as local execution evidence; retain your own terminal output and screenshots after running the script.

## Academic integrity and AI disclosure

AI assistance was used to structure the analysis, draft and review MongoDB aggregation pipelines, and improve documentation. The student must execute the queries on the imported dataset, verify the results, and be able to explain every stage, metric, threshold and limitation.
