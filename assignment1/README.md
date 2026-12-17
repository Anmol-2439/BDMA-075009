# Footwear Retail & Inventory Management with MongoDB

## Assignment details
- **Subject:** Database Management Systems (DBMS)
- **Institution:** FORE School of Management
- **Student:** Anmol
- **Roll number:** 075009

A reproducible MongoDB Basics and Data Preparation project using a **synthetic footwear retail dataset**. It demonstrates document modelling, relationships, embedding/referencing, data dictionaries, data cleaning, validation, CRUD, filters, projections, sorting, counts, aggregation, joins and explain plans.

> **Data notice:** All suppliers, customers, products, prices, dates, stock and orders are fictional. They are generated for academic demonstration and are not actual business records.

## Business problem
A footwear retailer manages products across categories, brands, sizes, suppliers, customers, orders and stock locations. Inconsistent product masters, duplicate records, invalid sizes, negative stock and broken references can cause inaccurate stock visibility and poor replenishment decisions. This database creates a consistent view of products and size/location-level inventory.

## Files
- `scripts/01_generate_raw_data.js` — reproducible raw dataset generator with deliberate quality defects.
- `scripts/02_clean_validate.js` — idempotent cleaning and validation; records before/after counts.
- `scripts/03_load_clean_data.js` — creates indexes on clean collections.
- `scripts/04_queries.js` — 10 query/aggregation examples, explain plan and isolated CRUD demo.
- `docs/DATABASE_DESIGN.md` — entities, relationships, document granularity, embedding/referencing decisions.
- `docs/DATA_DICTIONARY.md` — field meaning, BSON type, unit, allowed values and missing-value rules.
- `docs/SAMPLE_DOCUMENTS.md` — representative documents for all five clean collections.
- `docs/DATA_QUALITY_REPORT.md` — cleaning policy and observed results.
- `results/EXECUTION_RESULTS.md` — verified counts and representative query outputs from the connected Atlas database.

## Requirements
- MongoDB Community Server or MongoDB Atlas
- MongoDB Shell (`mongosh`)

## Run instructions
From the repository root:

```bash
cd assignment1
mongosh --file scripts/01_generate_raw_data.js
mongosh --file scripts/02_clean_validate.js
mongosh --file scripts/03_load_clean_data.js
mongosh --file scripts/04_queries.js
```

The generator resets the Assignment 1 collections before creating the raw dataset. The cleaning script clears and rebuilds only the clean collections and report, so it can be rerun without duplicate clean records. Do not run the generator against a database containing other work in collections with these project names.

## Database and collections
Database: `footwear_management`

| Collection | One document represents | Relationship |
|---|---|---|
| suppliers | One supplier | Referenced by products |
| products | One footwear style/SKU family | References supplier; embeds sizes |
| customers | One customer | Referenced by orders |
| inventory | One product-size-location stock record | References product |
| orders | One customer order | References customer; embeds line items |
| raw_* | Staging records with intentional defects | Used for cleaning demonstration |
| clean_* | Validated application records | Used for queries |

## Data preparation results
The deterministic source data contains 5 suppliers, 11 product records, 10 customer records, 44 inventory records and 13 order records. One duplicate identifier is deliberately included in each raw collection. After validation, the clean collections contain 4 suppliers, 8 products, 8 customers, 40 inventory records and 8 orders. The full cleaning summary and representative query results are in [Execution Results](results/EXECUTION_RESULTS.md).

## Query coverage
The script demonstrates:
1. Filter and projection of Sports products.
2. Price filter, projection and sorting.
3. Category counts with `$group`.
4. Low-stock detection.
5. Inventory-to-product join using `$lookup`.
6. Order-to-customer join and calculated order value.
7. Monthly revenue and pairs sold.
8. Customer counts by segment.
9. Distinct product sizes using `$unwind` and `$group`.
10. `explain("executionStats")` for a stock query.
11. Insert, read, update and delete in a temporary `query_demo` collection (does not modify business data).

## Design choices
Supplier, product, customer, inventory and order records are separate because they have independent lifecycles and are queried/updated independently. Product sizes are embedded as a small bounded list. Order line items are embedded because they are normally read with the order and preserve the purchased size, quantity and unit-price snapshot. Supplier, customer and product relationships use stable identifiers.

## Limitations
The dataset is small and synthetic. It demonstrates database design and preparation rather than proving actual market demand. It does not model returns, GST, discounts, stock transfers, reservations or concurrent point-of-sale updates. Explain-plan details depend on server version, indexes and data volume.

## Academic integrity
AI tools were used in parts of the coursework to support research planning, query development, debugging, documentation and report drafting. Specific use is disclosed in the relevant assignment documentation. The student remains responsible for validating data and outputs, understanding the implementation, and being able to explain and defend the submitted work.
