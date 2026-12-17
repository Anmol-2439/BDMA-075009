# Assignment 2 — Execution and Evidence

## 1. Import the data

Use the uploaded `IMDb_BDMA.imdb_cleaned.json` file (100,000-record JSON array). It is intentionally not stored in this repository because the IMDb source data is subject to non-commercial terms and redistribution restrictions.

In MongoDB Compass, create database `IMDb_BDMA`, collection `imdb_cleaned`, then choose **Add Data → Import JSON or CSV** and select the JSON file.

Alternatively, run:

```bash
mongoimport --uri "$MONGODB_URI" --db IMDb_BDMA --collection imdb_cleaned --file IMDb_BDMA.imdb_cleaned.json --jsonArray
```

## 2. Execute the assignment

From the repository root:

```bash
mongosh "$MONGODB_URI/IMDb_BDMA" --file assignment2/scripts/01_business_analysis.js | tee assignment2/results/execution_output.txt
```

The script is read-only. It runs the dataset profile and validation checks, BP01 genre aggregation, BP02 format/runtime aggregation and format-level reconciliation.

## 3. Evidence to retain before LMS submission

- [ ] Screenshot of the imported collection and its actual document count (expected: 100,000).
- [ ] Full terminal output saved as `execution_output.txt`.
- [ ] Screenshot of dataset profile and validation checks.
- [ ] Screenshot of BP01 genre aggregation output.
- [ ] Screenshot of BP02 format/runtime aggregation output.
- [ ] Screenshot of format-level reconciliation output.
- [ ] Confirm that MongoDB output reconciles with [VERIFIED_RESULTS.md](VERIFIED_RESULTS.md).
- [ ] If local results differ, investigate import/type issues and update the report with the actual MongoDB output.

## 4. Result provenance

IMDb requires the following acknowledgement for permitted non-commercial use: “Information courtesy of IMDb (https://www.imdb.com). Used with permission.” Do not upload the source JSON or redistribute it through this repository. Review IMDb's current terms before using the data.

`VERIFIED_RESULTS.md` contains checks and aggregate metrics independently calculated from the actual uploaded JSON file. These results are a dataset-level cross-check, **not proof of a MongoDB shell/Atlas execution**. Run the provided MongoDB script and save your own terminal output/screenshots. Do not describe the independent calculations as a MongoDB run.
