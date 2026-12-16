# Database Design — Footwear Retail & Inventory Management

**Subject:** Database Management Systems (DBMS)  
**Institution:** FORE School of Management  
**Student name:** Anmol  
**Roll number:** 075009

## 1. Domain and scope

The chosen domain is a multi-category footwear retailer selling casual shoes, sports shoes, sandals, formal shoes, and slippers. The database supports product master data, supplier details, customer details, stock by size and location, and customer orders. The main operational objective is to improve product and size-level stock visibility and reduce errors caused by inconsistent master data.

All records are synthetic and created only for this academic project.

## 2. Document granularity

| Entity / collection | Document granularity | Example identifier |
|---|---|---|
| Supplier | One document per supplier organisation | `supplierId` |
| Product | One document per footwear style/SKU family; size variants nested | `productId` |
| Customer | One document per customer | `customerId` |
| Inventory | One document per product + size + store location | `inventoryId` |
| Order | One document per customer order; line items nested | `orderId` |

An inventory document is deliberately at the product-size-location level. A single product may have different quantities for sizes 6, 7, 8, 9, and 10, and stock may differ between stores. Storing these separately makes replenishment queries precise.

## 3. Entities and relationships

- Supplier to Product: one-to-many. Each product references one supplier using `supplierId`.
- Product to Inventory: one-to-many. Each product may have multiple size/location stock records; each inventory record references `productId`.
- Customer to Order: one-to-many. Each order references `customerId`.
- Order to Product: many-to-many over time. Each order embeds an `items` array; each line item references `productId` and stores the purchased SKU, size, quantity, and unit price at the time of sale.

## 4. Relationship diagram

```text
SUPPLIERS (1) ────────< PRODUCTS (1) ────────< INVENTORY
                           ^
                           |
                           | productId in each order item
                           |
CUSTOMERS (1) ────────< ORDERS ──────────────< items[]
```

The line between orders and products is represented by embedded order line items containing a product reference. This is a practical many-to-many relationship pattern in a document database.

## 5. Embedding versus referencing

| Data | Decision | Reason |
|---|---|---|
| Supplier in product | Reference | Supplier data is shared by many products and may change independently. |
| Size variants in product | Embed | Small, bounded list that is normally read with the product. |
| Customer in order | Reference | Customer master record is reused and should not be duplicated in every order. |
| Order line items | Embed | Items are bounded by order size and are normally retrieved with the order. Historical unit price is retained as a transaction snapshot. |
| Product in inventory | Reference | Inventory is maintained independently for every size/location and product data is shared. |

## 6. Identifiers and integrity rules

Identifiers are stable string keys (`SUP-001`, `PRD-001`, `CUS-001`, `INV-0001`, `ORD-0001`). They are unique within their collection. Foreign-key-like references must point to an existing parent document. MongoDB does not enforce foreign keys automatically, so the preparation script checks references before loading clean collections.

Core validation rules:

- `productId`, `supplierId`, `customerId`, `inventoryId`, and `orderId` must be present and unique in their respective collections.
- Product category must belong to the allowed category list.
- Size must be a positive numeric value from the project's supported range.
- Prices and quantities must be non-negative; order quantity must be greater than zero.
- Dates must be valid ISO-compatible dates.
- Inventory must refer to an existing product.
- Each order must refer to an existing customer and each order item to an existing product.

## 7. Query and index rationale

Indexes are created on unique identifiers and common join/filter fields: `supplierId`, `customerId`, `productId`, `status`, and compound inventory keys (`productId`, `size`, `location`). These support lookups and reduce collection scans for frequent operational queries. Use `explain("executionStats")` to inspect whether a query uses an index; actual execution statistics vary by server and dataset size.
