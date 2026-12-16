# Results and execution evidence

After downloading and preparing the dataset and importing it into MongoDB, run these commands from the repository root:

    mkdir -p assignment2/results
    python assignment2/scripts/01_prepare_data.py > assignment2/results/cleaning_output.txt
    mongosh dbms_assignment2 assignment2/scripts/02_load_data.js > assignment2/results/load_validation.txt 2>&1
    mongosh dbms_assignment2 assignment2/scripts/03_business_queries.js > assignment2/results/mongosh_output.txt 2>&1
python assignment2/scripts/04_finalize_report.py

Copy the generated quality_report.json into this folder after checking it. The finalizer creates analysis_results.md and fills the result and interpretation fields in docs/ASSIGNMENT_REPORT.md from the actual MongoDB output.

Do not commit outputs until you have checked that:
- the cleaning reconciliation is true;
- imported document count equals clean_rows;
- country revenue and line totals reconcile to the overall eligible-sales totals;
- the sum of country line counts equals the full collection count;
- every displayed flagged-line rate has flaggedLines <= totalLines;
- threshold sensitivity is shown at 50, 100 and 200 lines for both products and countries.

No results are pre-filled because no MongoDB execution has been claimed. Screenshots may be added as supporting evidence, but they do not replace runnable scripts and output files.
