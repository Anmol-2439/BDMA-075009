# Dataset Quality Checklist and Cleaning Policy

## Source and permission
Daqing Chen (2015), Online Retail, UCI Machine Learning Repository, DOI https://doi.org/10.24432/C5BW33. Licence: Creative Commons Attribution 4.0 International (CC BY 4.0). Source: https://archive.ics.uci.edu/dataset/352/online-retail. UCI describes 541,909 invoice-line records from 1 December 2010 to 9 December 2011.

## Checklist and treatment

| Check | Why it matters | Reproducible treatment |
|---|---|---|
| Source, licence and coverage | Establishes provenance and scope | Cite UCI and CC BY 4.0; record workbook byte size and SHA-256. |
| Record grain | Avoids confusing lines with orders | One row is one product line on an invoice. |
| Exact duplicates | Avoids double counting repeated source rows | Count exact duplicates across all eight source fields; retain first occurrence. |
| Missing invoice/product IDs | Needed for grouping | Exclude rows without InvoiceNo or StockCode. |
| Missing description | Affects labels, not product identity | Retain null; use StockCode as product key. |
| Missing CustomerID | Prevents reliable customer attribution | Retain null; never invent an ID. |
| Missing country | Prevents geographic grouping | Convert blank/missing to UNKNOWN; exclude UNKNOWN from market revenue but retain in line-level quality counts. |
| Numeric types | Required for arithmetic | Parse Quantity and UnitPrice; exclude invalid or fractional quantities. |
| Invalid values | Prevents invalid totals | Exclude missing/unparseable quantity, missing/unparseable or negative unit price, and invalid date. Retain zero price but exclude it from positive-sales revenue. |
| Dates | Enables period filtering | Parse invoice date with day-first interpretation and retain valid dates. |
| Cancellation/return lines | Needed for problem 2 | Retain negative quantities and C-prefixed invoices; derive a Boolean flag. |
| Text consistency | Prevents accidental duplicate categories | Trim text whitespace; do not guess country mappings or alter source codes. |
| Outliers | Large values may be real transactions | Do not delete solely for being extreme; inspect and disclose. |
| Relationships | Ensures grouping keys are meaningful | Use invoiceNo, stockCode, customerId and country as grouping dimensions; do not create unsupported master records. |

## Cleaning reconciliation
The script checks:

raw_rows = exact_duplicate_rows_removed + invalid_rows_removed_union + fractional_quantity_rows_removed + clean_rows

The generated quality_report.json contains the counts and a balances Boolean. The value must be true. Missing-value counts and flagged-line counts are subsets of the cleaned population and are not separate exclusions.

## Files generated
- data/processed/online_retail_clean.jsonl: MongoDB Extended JSON Lines, with invoiceDate represented as BSON Date.
- data/processed/quality_report.json: source hash, source rows, duplicate/invalid counts, cleaned rows, missingness, flagged lines, positive-sales lines, date range and reconciliation.

## Limitations
Cleaning is rule-based and reproducible, but no rule can establish the business reason behind a cancellation/return. A negative quantity or C-prefixed invoice is treated as a flag for analysis, not proof of a particular operational cause. Missing customer IDs are retained rather than imputed.
