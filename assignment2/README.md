# Assignment 2 — IMDb Business Analysis

**Student:** Anmol | **Roll no.:** 075009

This assignment analyses IMDb movie and TV-series data using MongoDB aggregation pipelines. The working collection is `IMDb_BDMA.imdb_cleaned`.

## Dataset source
Use the cleaned collection ZIP in [Chirag Chalisgaonkar's IMDb project](https://github.com/chalischirag/project/blob/main/01_Data/Cleaned_Data/IMDb_BDMA.imdb_cleaned.zip). The upstream project documents a matched sample of 100,000 rated titles: 75,257 movies and 24,743 TV series. The source is IMDb's official non-commercial title basics and ratings datasets; see [IMDb dataset documentation](https://developer.imdb.com/non-commercial-datasets/). The exact source snapshot date is not documented.

Download and extract the ZIP, then import its JSON into MongoDB Compass as database `IMDb_BDMA`, collection `imdb_cleaned`.

## Business problems
1. **Genre portfolio planning:** compare genre title count, average rating, average votes, total votes and vote-weighted rating. A minimum group size of 500 titles is used as an exploratory screen.
2. **Format and runtime planning:** compare movie and TV-series outcomes across runtime categories using title count, average rating, average votes, high-rated share and total votes.

## Run
From the repository root:

```bash
mongosh "mongodb://localhost:27017/IMDb_BDMA" --file assignment2/scripts/01_business_analysis.js
```

The script is read-only. See [the full report](docs/ASSIGNMENT_REPORT.md), [data dictionary](docs/DATA_DICTIONARY.md), and [execution checklist](results/README.md).

**Important:** findings quoted in the report are attributed to the upstream IMDb project until independently reproduced. Save your own MongoDB output and screenshots after running the script; no execution evidence is fabricated.
