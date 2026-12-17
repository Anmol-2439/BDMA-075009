# Assignment 2 — Execution Evidence

## Dataset is available
The cleaned IMDb collection ZIP is available in [Chirag's source repository](https://github.com/chalischirag/project/blob/main/01_Data/Cleaned_Data/IMDb_BDMA.imdb_cleaned.zip). Download and extract it, then import the JSON into MongoDB Compass as database `IMDb_BDMA`, collection `imdb_cleaned`.

## Run the analysis
From the repository root:

```bash
mongosh "mongodb://localhost:27017/IMDb_BDMA" --file assignment2/scripts/01_business_analysis.js
```

## Evidence checklist
- [ ] Screenshot: imported `IMDb_BDMA.imdb_cleaned` collection and document count.
- [ ] Screenshot: dataset profile output from the script.
- [ ] Screenshot: Business Problem 1 genre aggregation output.
- [ ] Screenshot: Business Problem 2 format/runtime aggregation output.
- [ ] Save the full mongosh output as `assignment2/results/execution_output.txt`.
- [ ] Compare local results with the upstream source-project figures and revise the report if they differ.

## Integrity note
The upstream project documents its own sample profile and exploratory findings. The report attributes those findings to the source project; they are not represented as freshly executed results from this repository. Generate and retain your own output and screenshots after running the script. Do not fabricate screenshots or output.
