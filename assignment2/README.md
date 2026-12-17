# Assignment 2 — IMDb Business Analysis

**Student:** Anmol | **Roll no.:** 075009  
**Course:** Database Management Systems / BDMA  
**Marks:** 15 (individual)

This assignment uses a cleaned IMDb dataset of 100,000 movie and TV-series titles to investigate two distinct business problems using MongoDB queries and aggregation pipelines.

## Dataset and provenance

- **Dataset:** `IMDb_BDMA.imdb_cleaned.json` (uploaded source file; 100,000 records).
- **Upstream project:** [Chirag Chalisgaonkar — IMDb project](https://github.com/chalischirag/project).
- **Original source:** [IMDb Non-Commercial Datasets](https://developer.imdb.com/non-commercial-datasets/), using title basics and ratings joined by `tconst`.
- **Unit of observation:** one rated movie or TV-series title.
- **Observed composition:** 75,257 movies and 24,743 TV series.
- **Snapshot date / extraction date:** not documented by the upstream project; this is a fixed 100,000-record sample, not a live IMDb feed.
- **File size:** 39,129,755 bytes. SHA-256: `bda444cd1cd2fe4fbc996d675759ec917e9ba895588093657bb0affa4cae5535`.

The JSON export was inspected directly for this assignment. It contains 100,000 records and the fields documented in [DATA_DICTIONARY.md](docs/DATA_DICTIONARY.md). Verify the local file with `shasum -a 256 IMDb_BDMA.imdb_cleaned.json` (macOS) or `sha256sum IMDb_BDMA.imdb_cleaned.json` (Linux) against the checksum above. The source dataset is not committed to this repository because IMDb's non-commercial terms and redistribution restrictions must be respected. Retain the original file locally for import.

**Usage and attribution:** IMDb states that its datasets are for personal and non-commercial use, subject to its terms, and that the data must not be republished or redistributed. This repository therefore does not contain the JSON file. Keep the source file for your own permitted academic analysis only, do not upload it to GitHub or share it, and review the current terms before use. Include IMDb's required acknowledgement in your report: *“Information courtesy of IMDb (https://www.imdb.com). Used with permission.”* The upstream GitHub project is cited for provenance; it does not grant additional rights to IMDb data.

## Business problems

1. **Genre portfolio planning:** compare genre volume, average rating, average votes, total votes and vote-weighted rating. An exploratory opportunity flag uses 500–10,000 titles, average rating >= 6.5 and average votes >= 3,000.
2. **Format and runtime planning:** compare movie and TV-series performance across runtime bands using title count, average rating, average votes, high-rated count/share and total votes.

Each problem identifies a stakeholder, decision, metrics, recommendation and limitations in [the assignment report](docs/ASSIGNMENT_REPORT.md).

## Files

- `scripts/01_business_analysis.js` — read-only MongoDB data-quality checks and both aggregation analyses.
- `docs/ASSIGNMENT_REPORT.md` — problem statements, methods, findings, recommendations and limitations.
- `docs/DATA_DICTIONARY.md` — source, field meanings, types, units and missing-value treatment.
- `results/VERIFIED_RESULTS.md` — dataset profile and independently checked results from the uploaded JSON.
- `results/README.md` — import, execution and evidence checklist.

## Import and run

### Option A — MongoDB Compass
1. Create database `IMDb_BDMA` and collection `imdb_cleaned`.
2. Choose **Add Data → Import JSON or CSV**.
3. Select the locally saved `IMDb_BDMA.imdb_cleaned.json`.
4. Import it as a JSON array. Preserve numeric fields as numbers and `genres` as an array.
5. Confirm the collection count is 100,000.

### Option B — mongoimport
From the directory containing the JSON file:

```bash
mongoimport --uri "$MONGODB_URI" --db IMDb_BDMA --collection imdb_cleaned --file IMDb_BDMA.imdb_cleaned.json --jsonArray
```

Set `MONGODB_URI` in your local shell. Never commit a connection string or credentials.

### Execute the analysis

From the repository root:

```bash
mongosh "$MONGODB_URI/IMDb_BDMA" --file assignment2/scripts/01_business_analysis.js | tee assignment2/results/execution_output.txt
```

The script is read-only: it does not insert, update or delete records. It prints the dataset profile, validation checks, BP01 genre aggregation, BP02 runtime aggregation and format-level reconciliation.

**Execution-status note (important):** the uploaded JSON was inspected and the reported dataset metrics were independently calculated from its actual records. A live MongoDB shell/Atlas execution has not yet been captured. Therefore, this repository is prepared for execution but is **not fully submission-ready until you run the script against the imported collection, save the actual output, and verify that it reconciles with the independent checks**. Do not submit a blank or fabricated execution log.

## Academic integrity and AI disclosure

AI assistance was used to structure the analysis, draft and review MongoDB aggregation pipelines, and improve documentation. The dataset was inspected directly; reported reference calculations are identified as independent dataset checks rather than MongoDB execution evidence. The student must execute the MongoDB script, verify the output, and be able to explain every stage, metric, threshold and limitation.
