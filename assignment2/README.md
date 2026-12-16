# Assignment 2 — Two Business Problems, Analysed With Queries

**Student:** Anmol  
**Roll number:** 075009  
**Institution:** FORE School of Management  
**Course:** Database Management Systems (DBMS)

This is the individual Assignment 2 submission. It uses a dataset different from Assignment 1 (the footwear inventory dataset): the UCI Online Retail invoice-line dataset.

## Business problems
1. **Geographic market performance:** compare positive-sales revenue, revenue share and invoice counts across countries.
2. **Cancellation/return-line exposure:** identify products and countries with elevated cancellation/return-flagged line rates, using a minimum-volume floor and sensitivity checks.

## Repository map
- docs/ASSIGNMENT_REPORT.md — full report and interpretation framework.
- docs/DATA_DICTIONARY.md — source fields, MongoDB types, record grain and relationships.
- docs/DATA_QUALITY.md — validation checklist, cleaning decisions and reconciliation.
- scripts/00_download_dataset.py — downloads the official UCI archive.
- scripts/01_prepare_data.py — cleans the workbook and writes MongoDB Extended JSON plus a quality report.
- scripts/02_load_data.js — creates indexes and validates the MongoDB collection.
- scripts/03_business_queries.js — runs both analyses, reconciliations, threshold sensitivity and explain statistics.
- scripts/04_finalize_report.py — converts verified outputs into an executed results appendix and fills the report's result fields.
- results/README.md — instructions for saving actual query outputs.
- data/raw/ — source workbook downloaded locally; not committed.
- data/processed/ — generated data and cleaning evidence; not committed.

## Dataset source and licence
Chen, D. (2015). Online Retail [Dataset]. UCI Machine Learning Repository. DOI: https://doi.org/10.24432/C5BW33. Licence: Creative Commons Attribution 4.0 International (CC BY 4.0). UCI describes 541,909 invoice-line records from 1 December 2010 to 9 December 2011. One row is a product line on an invoice, not a whole order.

## Run instructions

### Prerequisites
- Python 3.9+
- MongoDB Community Server or MongoDB Atlas
- MongoDB Shell (mongosh)
- MongoDB Database Tools (mongoimport)

### 1. Install Python dependencies
    python -m pip install -r assignment2/requirements.txt

### 2. Download the source workbook
From the repository root:
    python assignment2/scripts/00_download_dataset.py

If the download is blocked, manually download Online Retail.xlsx from https://archive.ics.uci.edu/dataset/352/online-retail and place it in assignment2/data/raw/Online Retail.xlsx.

### 3. Prepare and validate data
    python assignment2/scripts/01_prepare_data.py

This creates:
- data/processed/online_retail_clean.jsonl
- data/processed/quality_report.json

### 4. Import into MongoDB
    mongoimport --drop --db dbms_assignment2 --collection retail_lines --file assignment2/data/processed/online_retail_clean.jsonl
    mongosh dbms_assignment2 assignment2/scripts/02_load_data.js

### 5. Run both analyses and save output
    mkdir -p assignment2/results
    mongosh dbms_assignment2 assignment2/scripts/03_business_queries.js > assignment2/results/mongosh_output.txt 2>&1

Generate the final report and results appendix:

    python assignment2/scripts/04_finalize_report.py

This reads the verified cleaning report and machine-readable MongoDB output, writes results/analysis_results.md, and fills the result fields in docs/ASSIGNMENT_REPORT.md. Review the generated interpretation and limitations before submitting.

## Analytical definitions
- Positive-sales revenue (GBP): sum of quantity × unit price for positive-quantity, positive-price, non-cancellation lines.
- Revenue share (%): country positive-sales revenue divided by total positive-sales revenue × 100.
- Cancellation/return-flagged line: invoice number begins with C (case-insensitive) OR quantity is negative. This is a line-level proxy; it does not identify the reason.
- Flagged-line rate (%): flagged lines divided by all lines in that product/country group × 100.
- Volume floor: 50, 100 and 200 lines are tested. The 100-line floor is the primary display threshold; it is an analyst choice, not a source-defined rule.

## Interpretation limits
The source is historical and should not be represented as current market conditions. Revenue is not profit because margin, marketing cost, shipping cost and fulfilment cost are unavailable. Cancellation/return flags do not contain reason codes and do not prove product defects or service failures. Line-based rates are not invoice-level cancellation probabilities.

## AI-use disclosure
An AI assistant was used to help structure the report, draft and review MongoDB/Python scripts, and check the assignment requirements. The student is responsible for running the code, verifying every output, understanding the queries and defending the analysis.

## Submission status
The code and report framework are committed. Actual data-quality counts and MongoDB outputs must be generated by running the workflow above; do not submit placeholders as findings. The raw UCI workbook and generated output files are intentionally not committed to Git.


## Run it entirely from GitHub Actions
A workflow is included at .github/workflows/assignment2-analysis.yml. Open the repository's **Actions** tab, select **Assignment 2 — Run MongoDB analysis**, choose **Run workflow**, and confirm. The workflow:
1. Downloads the original UCI workbook.
2. Runs the Python cleaning and quality checks.
3. Starts a MongoDB 7 service and imports the prepared invoice lines.
4. Executes both aggregation analyses, reconciliation checks, sensitivity tests and explain statistics.
5. Generates the executed results appendix and fills the report from the verified output.
6. Commits the quality report, query outputs and completed report to assignment2/results/ and assignment2/docs/, and uploads the execution logs as a workflow artifact.

The workflow needs GitHub Actions to be enabled and the repository's Actions permissions to allow workflow commits. If the run fails, inspect the failed step in the Actions log; do not treat an unsuccessful run as verified evidence.
