# Data Quality and Preparation Report

## Method
The raw collections simulate spreadsheet, billing and stock-register inputs. The generator deliberately includes duplicate identifiers, missing required values, category/city case variants, numeric strings, invalid sizes, negative quantities/prices, invalid dates and broken references. The cleaning script uses stable business identifiers, normalises accepted values, converts compatible numeric strings, validates ranges and references, and stores accepted documents in separate `clean_*` collections.

## Observed results
These counts were verified against the connected MongoDB Atlas database after generation and cleaning.

| Collection | Raw records | Clean records | Rejected | Duplicate IDs |
|---|---:|---:|---:|---:|
| Suppliers | 5 | 4 | 1 | 1 |
| Products | 11 | 8 | 3 | 1 |
| Customers | 10 | 8 | 2 | 1 |
| Inventory | 44 | 40 | 4 | 1 |
| Orders | 13 | 8 | 5 | 1 |
| **Total** | **83** | **68** | **15** | **5** |

## Issues and treatment
| Issue | Treatment |
|---|---|
| Duplicate business identifiers | Retain first occurrence; reject later duplicates. |
| Missing supplier/product/customer names | Reject records with missing required values. |
| Category spelling/case variants | Map recognised aliases to canonical categories. |
| City and brand casing | Trim and standardise text. |
| Numeric strings | Convert prices, sizes and quantities to numeric values when valid. |
| Invalid size / negative stock / invalid price | Reject records or invalid order lines. |
| Broken supplier/product/customer references | Reject the orphaned product, inventory row or order. |
| Invalid order date | Reject the order. |
| Order with no valid line items | Reject the order after line-level validation. |

## Reconciliation
The raw totals reconcile to 83 records; clean totals reconcile to 68 records. The five duplicate IDs are included in the 15 rejected records. Remaining rejections are invalid records or records with broken references. The detailed machine-readable counts are stored in the `cleaning_reports` collection.

## Limitations
The dataset is deterministic and synthetic. These results demonstrate the implemented validation rules only; they are not evidence about a real footwear retailer. A production system should add MongoDB schema validation, stronger email/phone validation, audit trails and operational access controls.
