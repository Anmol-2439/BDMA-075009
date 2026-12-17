# Assignment 2 — Execution and Evidence

## 1. Import the data

Download the cleaned IMDb ZIP from [Chirag's project repository](https://github.com/chalischirag/project/blob/main/01_Data/Cleaned_Data/IMDb_BDMA.imdb_cleaned.zip). Inspect the archive before import: the source folder's README currently says the dataset upload is pending even though a ZIP file is present.

Import the cleaned JSON into database `IMDb_BDMA`, collection `imdb_cleaned`. Do not upload the IMDb dataset into this repository; follow IMDb's current non-commercial terms and the file-specific licence/notice.

## 2. Execute the assignment

From the repository root:

```bash
mongosh "mongodb://localhost:27017/IMDb_BDMA" --file assignment2/scripts/01_business_analysis.js | tee assignment2/results/execution_output.txt
```

For Atlas, use your own connection URI locally. Never commit credentials or a connection string.

## 3. Evidence to retain

- [ ] Screenshot of the imported collection and its actual document count.
- [ ] Full terminal output saved as `execution_output.txt`.
- [ ] Screenshot of the dataset profile and validation checks.
- [ ] Screenshot of BP01 genre aggregation output.
- [ ] Screenshot of BP02 format/runtime aggregation output.
- [ ] Screenshot of the format-level reconciliation output.
- [ ] Confirm that local output counts and metrics reconcile to the imported collection.
- [ ] If local results differ from the upstream reference, update the report with the locally reproduced figures and explain the difference.

## 4. What the reference files mean

`REFERENCE_RESULTS.md` and the two `REFERENCE_*.json` files are copied/derived from the upstream project's published output files. They are **reference evidence from the source project**, not proof that the queries have been run from this assignment repository or on the student's Atlas cluster. Do not describe them as your own execution screenshots or local results.

The assignment is fully reproducible once the cleaned JSON export is available and imported. The source repository's accompanying README currently states “Dataset file upload pending”; if the ZIP does not contain the export, obtain the cleaned JSON from the owner before submission. Never invent output or screenshots.
