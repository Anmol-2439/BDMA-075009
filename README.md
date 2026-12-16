# FORE School of Management — DBMS Assignments

**Student:** Anmol  
**Roll number:** 075009  
**Course:** Database Management Systems (DBMS)

This public individual repository contains the MongoDB assignments.

## Submission folders

| Folder | Assignment | Dataset / topic |
|---|---|---|
| [assignment1/](assignment1/README.md) | MongoDB Basics & Data Preparation | Synthetic footwear retail and inventory management |
| [assignment2/](assignment2/README.md) | Two Business Problems, Analysed With Queries | IMDb movies and TV-series dataset |

## Assignment 1
- [Assignment 1 README](assignment1/README.md)
- [Database design](assignment1/docs/DATABASE_DESIGN.md)
- [Data dictionary](assignment1/docs/DATA_DICTIONARY.md)
- [Data quality report](assignment1/docs/DATA_QUALITY_REPORT.md)

## Assignment 2 — IMDb Business Analysis
- [Assignment 2 README and run instructions](assignment2/README.md)
- [Full business report](assignment2/docs/ASSIGNMENT_REPORT.md)
- [Data dictionary](assignment2/docs/DATA_DICTIONARY.md)
- [MongoDB queries and aggregation pipelines](assignment2/scripts/01_business_analysis.js)
- [Execution evidence instructions](assignment2/results/README.md)

## Assignment 2 business problems

1. **Genre portfolio planning:** identify genres combining audience satisfaction and engagement.
2. **Content format and runtime planning:** compare movies and TV series across runtime bands.

The IMDb data is attributed to [Chirag's public BDMA project repository](https://github.com/chalischirag/project) and the [official IMDb non-commercial datasets](https://developer.imdb.com/non-commercial-datasets/).

## Reproducibility and academic integrity

Assignment 2 includes runnable, read-only MongoDB queries and aggregation pipelines. Import the cleaned IMDb dataset into the `IMDb_BDMA.imdb_cleaned` collection, execute the script and save your actual outputs and screenshots in `assignment2/results/`. Reference observations in the report are attributed to saved outputs in the source repository; they are not represented as execution evidence from this repository.

AI assistance was used to structure and explain the MongoDB analysis. The student is responsible for executing the queries, verifying results and explaining the analysis.
