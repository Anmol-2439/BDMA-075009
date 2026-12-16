# Assignment 2 — Two Business Problems, Analysed With Queries

**Anmol | 075009**  
**Database Management Systems (DBMS) | FORE School of Management**

## 1. Executive overview
This individual assignment uses the UCI Online Retail dataset, different from the synthetic footwear inventory dataset used in Assignment 1. MongoDB filters and aggregation pipelines investigate two decisions: (1) geographic market performance and (2) cancellation/return-line exposure by product and country.

The dataset is historical. The analysis describes records in the source period and is not a claim about current retail conditions.

## 2. Data source, permission and record meaning
- Dataset: Online Retail.
- Creator: Daqing Chen.
- Repository: UCI Machine Learning Repository.
- Citation: Chen, D. (2015). Online Retail [Dataset]. https://doi.org/10.24432/C5BW33.
- Licence: Creative Commons Attribution 4.0 International (CC BY 4.0).
- Source page: https://archive.ics.uci.edu/dataset/352/online-retail
- Published source size: 541,909 records and eight fields.
- Period: 1 December 2010 to 9 December 2011.
- Record grain: one product line on an invoice. An invoice may contain several product-line records.
- Currency: pounds sterling (GBP).

Source fields and MongoDB types are documented in DATA_DICTIONARY.md. Invoice and product identifiers allow line records to be grouped into invoices and products. Missing customer identifiers are not imputed.

## 3. Data preparation and quality evidence
The raw workbook is downloaded without modification. The preparation script:
1. Reads the eight source fields and records each row's source position.
2. Removes exact duplicate rows only.
3. Standardises text whitespace and retains missing descriptions/customer IDs as null.
4. Converts quantity to an integer, unit price to a numeric value and invoice date to a date.
5. Excludes records with missing invoice/product identifiers, invalid quantity, missing or negative unit price, invalid date, or fractional quantity.
6. Retains negative-quantity and C-prefixed invoice lines for cancellation/return analysis.
7. Converts blank country values to UNKNOWN without guessing a replacement.
8. Derives lineValue and isCancellation.

### Cleaning evidence — populate from the generated report
| Measure | Actual value |
|---|---:|
| Raw source rows | [insert raw_rows] |
| Exact duplicate rows removed | [insert exact_duplicate_rows_removed] |
| Invalid rows removed (union) | [insert invalid_rows_removed_union] |
| Fractional-quantity rows removed | [insert fractional_quantity_rows_removed] |
| Clean rows retained | [insert clean_rows] |
| Missing customer IDs retained | [insert missing_customer_ids_retained] |
| Missing descriptions retained | [insert missing_descriptions_retained] |
| Cancellation/return-flagged lines retained | [insert cancellation_or_return_flagged_lines] |
| Earliest invoice date | [insert min_invoice_date] |
| Latest invoice date | [insert max_invoice_date] |
| Workbook SHA-256 | [insert source_file_sha256] |

**Reconciliation:** raw_rows = exact_duplicate_rows_removed + invalid_rows_removed_union + fractional_quantity_rows_removed + clean_rows. The generated report includes a Boolean balances; it must be true. Missingness and flagged-line counts are subsets of clean rows and must not be added again.

## 4. Business problem 1 — Geographic market performance

### Decision framing
- **Stakeholder:** Head of International Sales / Commercial Director.
- **Decision:** Which recorded markets contribute the most positive-sales revenue, and how concentrated is revenue across countries?
- **Population:** cleaned invoice lines with positive quantity, positive unit price, isCancellation = false, and a known country.
- **Period:** full source period, 1 December 2010–9 December 2011.
- **Fields:** country, quantity, unitPrice, invoiceNo, invoiceDate, isCancellation.
- **Primary metric:** positive-sales revenue in GBP.
- **Supporting metrics:** revenue share (%) and distinct invoice count.

### Metric and query logic
For each eligible line: lineRevenueGBP = quantity × unitPrice.

For each country: countryRevenueGBP = sum(lineRevenueGBP).

Revenue share (%) = countryRevenueGBP ÷ total eligible revenue across all known countries × 100.

The denominator is positive-sales revenue across all known countries in the same period. It is not the number of invoices, customers or rows. Invoice count is a distinct count of invoiceNo within each country.

Pipeline stage order:
1. $match selects eligible sales.
2. $set computes line revenue in GBP.
3. $group aggregates line counts, distinct invoice identifiers and revenue by country.
4. $set converts the invoice identifier array into a distinct invoice count.
5. $project selects report fields and rounds currency for display.
6. $sort ranks countries by revenue.
7. $limit returns the leading markets.

A separate pipeline groups revenue by country, calculates the overall denominator and then calculates each country's share.

### Results — insert actual MongoDB output
- Total positive-sales lines: [insert from Problem 1 reconciliation].
- Total positive-sales revenue: £[insert Problem 1B].
- Top countries by revenue: [paste top 10 rows from Problem 1A].
- Top country revenue shares: [paste top 10 rows from Problem 1C].
- Country totals reconcile to: [insert check result].

### Interpretation
- **Finding:** [State leading countries, revenue and shares from executed output.]
- **Business meaning:** [Describe observed revenue concentration and relative market scale. Do not infer why a country performs better from these fields alone.]
- **Recommendation:** Use the largest markets as candidates for a deeper commercial review. Before reallocating sales or marketing resources, compare gross margin, fulfilment/shipping cost, marketing spend, customer acquisition cost and service levels.
- **Limitations:** The dataset does not include profit, marketing spend, shipping costs, stock availability, population or current market conditions. Revenue is not profit and historical association does not establish causation.

## 5. Business problem 2 — Cancellation/return-line exposure

### Decision framing
- **Stakeholder:** E-commerce Operations Manager / Product Category Manager.
- **Decision:** Which products and countries should be prioritised for investigation of cancellation/return patterns?
- **Population:** all cleaned invoice lines in the source period, including C-prefixed invoices and negative-quantity lines.
- **Period:** full source period, 1 December 2010–9 December 2011.
- **Fields:** invoiceNo, stockCode, description, quantity, country, invoiceDate, isCancellation.
- **Numerator:** flagged invoice lines in a group.
- **Denominator:** all cleaned invoice lines in that group.
- **Metric:** flaggedLineRatePct = flaggedLines ÷ totalLines × 100.

A line is flagged when its invoice number begins with C (case-insensitive) or its quantity is negative. This is a transparent line-level proxy for cancellation/return exposure. It is not an order cancellation probability, return reason, refund amount or monetary loss.

### Query logic and volume threshold
The pipeline:
1. $match restricts to the full source date range.
2. $group counts all lines and flagged lines by product or country.
3. $match applies a minimum line-count floor.
4. $set computes the rate from the stated numerator and denominator.
5. $project displays the group, counts and percentage.
6. $sort ranks rate descending, with larger volume as the tie-breaker.
7. $limit displays the top groups.

The primary display floor is **100 invoice lines**. This analyst-selected floor reduces unstable percentages from very small groups; it is not a statistical significance test or a UCI rule. The query repeats product and country rankings at **50, 100 and 200 lines** to test sensitivity.

### Results — insert actual MongoDB output
- Top products at 100-line floor: [paste Problem 2A with numerator, denominator and rate].
- Top countries at 100-line floor: [paste Problem 2B with numerator, denominator and rate].
- Product threshold sensitivity (50/100/200): [summarise which top groups persist].
- Country threshold sensitivity (50/100/200): [summarise which top groups persist].
- Collection-wide flagged line count: [insert reconciliation output].
- Collection-wide clean line count: [insert countDocuments output].

### Interpretation
- **Finding:** [Name highest-rate product/country groups and state flagged lines / total lines alongside each rate.]
- **Business meaning:** A high line rate identifies a group for investigation. It does not establish poor product quality, misleading listings or delivery failure.
- **Recommendation:** Review underlying flagged invoices and classify reasons. If reason codes are available, separate customer cancellations, stock issues, payment failures, returns and fulfilment errors before choosing an intervention.
- **Limitations:** The dataset does not contain cancellation reasons, refund values, complaints, delivery performance or defect codes. A line-based rate gives each line equal weight regardless of value or units. The flag is a proxy, not a verified reason classification.

## 6. MongoDB verification and reconciliation
Run scripts/02_load_data.js and scripts/03_business_queries.js. Retain console output in results/mongosh_output.txt.

Required checks:
1. db.retail_lines.countDocuments({}) equals clean_rows in quality_report.json.
2. Sum of country sales-line counts equals the eligible positive-sales line count.
3. Sum of country revenue equals total positive-sales revenue, allowing only display-rounding differences.
4. Sum of country line counts for Problem 2 equals the clean collection count.
5. For every group, flaggedLines <= totalLines and the rate is between 0 and 100.
6. The 50/100/200-line sensitivity outputs are generated for products and countries.
7. Record explain executionStats if execution performance is discussed.

### Execution evidence
- MongoDB version: [insert]
- Imported collection count: [insert]
- Required-field/type issue count: [insert]
- Positive-sales reconciliation: [pass/fail and values]
- Full-line reconciliation: [pass/fail and values]
- Explain execution time/documents examined: [insert if reported]

## 7. Conclusion and recommendations
[Complete only after actual query outputs have been inserted. Summarise the two strongest verified findings, recommended action for each stakeholder, whether rate rankings are robust to the volume floor, and the most important limitations.]

## 8. Submission checklist
- [ ] Dataset source, licence, citation and period documented.
- [ ] Record grain and source/derived fields explained.
- [ ] Quality checks, cleaning decisions and before/after counts recorded.
- [ ] Two distinct problems have named stakeholders, decisions, populations, periods and metrics.
- [ ] Runnable MongoDB queries and actual outputs included.
- [ ] Numerators, denominators, units, pipeline stages and thresholds explained.
- [ ] Source-to-cleaned and query-level reconciliations pass.
- [ ] Product and country sensitivity at 50/100/200 lines included.
- [ ] Findings, business meaning, recommendations and limitations completed.
- [ ] AI use disclosed; student can explain every query and claim.

## Reference
Chen, D. (2015). Online Retail [Dataset]. UCI Machine Learning Repository. https://doi.org/10.24432/C5BW33. Licence: CC BY 4.0.
