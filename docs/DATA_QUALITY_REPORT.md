# Data Quality and Preparation Report

## 1. Purpose

The raw collections simulate records arriving from spreadsheets, billing exports, and stock registers. Such sources can contain inconsistent labels, duplicate rows, missing values, mixed data types, invalid ranges, and references to records that do not exist. The preparation script transforms these staged records into validated collections.

## 2. Issues deliberately represented

| Data-quality dimension | Example issue | Treatment |
|---|---|---|
| Duplicate records | Repeated supplier/product/customer/order identifier | Keep first valid occurrence; count later duplicates as removed |
| Missing values | Missing product name or customer name | Reject record when a required field is absent |
| Inconsistent types | Price or stock quantity stored as text | Convert numeric strings; reject non-numeric values |
| Category variants | `sports`, `SPORTS`, `Sport Shoes` | Map recognised variants to canonical category |
| Whitespace/case | `  delhi `, mixed brand casing | Trim and standardise text |
| Invalid ranges | Negative stock, zero/negative price, invalid shoe size | Reject affected record |
| Broken references | Product points to unknown supplier; order points to unknown customer/product | Reject orphaned record or invalid line item; reject order if no valid items remain |
| Invalid dates | Unparseable date text | Reject record when date is required |

## 3. Cleaning sequence

1. Read raw collections and capture initial counts.
2. Standardise text fields and recognised category aliases.
3. Convert numeric strings into numbers and date strings into BSON Date values.
4. Check required fields and allowed ranges.
5. Deduplicate using stable business identifiers.
6. Validate references against the cleaned parent collections.
7. Write accepted documents to clean collections and rejected-record summaries to the report.
8. Capture final counts and print before/after statistics.

## 4. Expected output

The script writes a document to `cleaning_reports` with a timestamp and a per-collection summary containing raw count, accepted count, rejected count, and duplicate count. Exact counts are calculated at runtime. This is intentional: the report should reflect the dataset actually generated and processed, not manually estimated values.

## 5. How to interpret results

- **Accepted** means the record passed required-field, type, range, uniqueness, and applicable reference checks.
- **Rejected** means the record could not safely be loaded into the clean collection.
- **Duplicate** is a rejected repeat of an identifier already accepted or encountered.
- A valid product can have zero stock; zero is not the same as missing stock.
- A product with no inventory row is not assumed to have zero stock. It is treated as missing stock information and should be investigated.

## 6. Limitations

The project uses a small deterministic synthetic dataset to demonstrate preparation logic. It does not model GST, returns, discounts, multiple warehouses with transfers, reservations, or real-time point-of-sale concurrency. In production, validation should also be enforced at application level and with MongoDB schema validation, access controls, backups, and audit logs.
