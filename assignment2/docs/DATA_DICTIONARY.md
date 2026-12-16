# Data Dictionary and Record Model

**Dataset:** UCI Online Retail (Chen, 2015)  
**Record grain:** one product line on one invoice  
**Currency:** GBP (£)  
**Source period:** 2010-12-01 to 2011-12-09

## Source fields and MongoDB representation

| Source field | MongoDB field | Type after cleaning | Meaning | Treatment |
|---|---|---|---|---|
| InvoiceNo | invoiceNo | String | Invoice identifier | Required; preserve as text; prefix C identifies cancellation. |
| StockCode | stockCode | String | Product identifier | Required; preserve leading zeros and alphanumeric codes. |
| Description | description | String or null | Product description | Trim whitespace; missing value retained as null. |
| Quantity | quantity | Integer | Quantity on this invoice line | Required integer; negative values retained for return/cancellation analysis. |
| InvoiceDate | invoiceDate | BSON Date | Invoice date and time | Required and parseable; stored as BSON Date through Extended JSON. |
| UnitPrice | unitPrice | Double | Unit price in GBP | Required numeric; negative values excluded; zero retained but excluded from positive-sales revenue. |
| CustomerID | customerId | String or null | Customer identifier | Missing values retained as null; no imputation. |
| Country | country | String | Customer's recorded country | Trimmed; blank/missing values represented as UNKNOWN. |

## Derived fields

| Field | Type | Definition |
|---|---|---|
| sourceRow | Integer | Original workbook row position, retained for traceability. |
| lineValue | Double | quantity × unitPrice, in GBP; may be negative. |
| isCancellation | Boolean | True when invoiceNo begins with C (case-insensitive) OR quantity is negative. |

## Relationships and modelling decisions
This is a denormalised invoice-line dataset. MongoDB stores one document per line to preserve source grain and allow the same collection to answer product-, country- and invoice-level questions.

- **Invoice relationship:** invoiceNo groups multiple line documents into an invoice. It is a grouping key, not a separate embedded invoice object.
- **Product relationship:** stockCode groups lines belonging to the same product. Product descriptions are labels, not stable keys.
- **Customer relationship:** customerId groups lines for customers with known IDs. Missing IDs are not guessed or backfilled.
- **Geographic dimension:** country is a line-level attribute supplied by the source and used to group market performance.

No artificial customer, product or invoice master records are created. The analysis uses grouping and distinct invoice IDs rather than joining invented collections.

## Metric definitions
- Positive-sales revenue (GBP): sum of quantity × unitPrice for lines with quantity > 0, unitPrice > 0, isCancellation = false, and known country.
- Revenue share (%): a country's eligible positive-sales revenue divided by eligible revenue across all countries, multiplied by 100.
- Flagged cancellation/return line: isCancellation = true.
- Flagged-line rate (%): flagged invoice lines divided by all invoice lines in the group, multiplied by 100.
