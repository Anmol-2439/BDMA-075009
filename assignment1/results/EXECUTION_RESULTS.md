# Assignment 1 — Execution Results

**Database:** `footwear_management`  
**Execution environment:** Connected MongoDB Atlas cluster (MongoDB 8.0.40)  
**Dataset:** Deterministic synthetic footwear retail records

## 1. Raw and clean collection counts

| Collection | Raw | Clean |
|---|---:|---:|
| Suppliers | 5 | 4 |
| Products | 11 | 8 |
| Customers | 10 | 8 |
| Inventory | 44 | 40 |
| Orders | 13 | 8 |
| **Total** | **83** | **68** |

The raw data deliberately includes one duplicate identifier in each collection. The clean records are stored separately. The `cleaning_reports` collection stores the per-collection quality summary.

## 2. Verified query outputs

### Products in the Sports category, sorted by MRP descending

| Product ID | Product | MRP (INR) |
|---|---|---:|
| PRD-007 | Trail Grip Shoe | 2,899 |
| PRD-001 | Everyday Runner | 2,499 |
| PRD-005 | Kids Play Shoe | 1,599 |

### Products priced below INR 2,000, sorted by MRP ascending

| Product | Category | MRP (INR) |
|---|---|---:|
| Home Soft Slipper | Slippers | 499 |
| Daily Comfort Sandal | Sandals | 1,299 |
| Kids Play Shoe | Sports | 1,599 |
| Weekend Slip-on | Casual | 1,899 |

### Product count by category

| Category | Products |
|---|---:|
| Sports | 3 |
| Casual | 2 |
| Slippers | 1 |
| Sandals | 1 |
| Formal | 1 |

### Low-stock inventory
The query identified 14 size/location rows where quantity was less than or equal to the reorder level of 8. Five rows had zero stock. The complete query returns product ID, size, location, quantity and reorder level.

### Monthly revenue from non-cancelled orders

| Month | Revenue (INR) | Pairs sold |
|---|---:|---:|
| 2026-01 | 4,598 | 2 |
| 2026-02 | 11,394 | 6 |
| 2026-03 | 5,998 | 2 |
| 2026-04 | 2,398 | 2 |
| 2026-06 | 1,648 | 2 |

May does not appear because there were no qualifying non-cancelled order line items in that month after cleaning.


### Customer segments
| Segment | Customers |
|---|---:|
| Retail | 3 |
| Online | 3 |
| Wholesale | 2 |

### Distinct sizes in the product catalogue
The aggregation returned UK sizes 3 through 12 (10 distinct values).

### Relationship-aware order query
The `$lookup` from `clean_orders` to `clean_customers` successfully returned 8 valid order/customer pairs and calculated order value as the sum of quantity multiplied by unit price for each line item.

### Explain plan
The indexed stock-threshold query (`quantity <= 8`) used an `IXSCAN` on `quantity_1_reorderLevel_1` in the connected Atlas database. This is evidence of index use for that threshold filter; the exact plan may differ after a fresh local import.

### CRUD demonstration
An isolated temporary document was inserted with quantity 5, updated to quantity 7, read back successfully, and deleted. The business collections were not modified by this demonstration.

## 3. Interpretation
- Sports is the largest product category in this small sample (3 of 8 products).
- The low-stock query identifies specific size/location combinations requiring replenishment review; it does not mean every product is low on stock.
- Monthly revenue is calculated from non-cancelled order line items as quantity multiplied by recorded unit price.
- The dataset is synthetic, so these patterns demonstrate query mechanics and should not be interpreted as actual market demand.

## 4. Verification notes
These counts and outputs were queried from the connected Atlas database during project preparation. They are not screenshots of a live mongosh terminal. For final submission, run the four scripts from the README in your own MongoDB environment and add screenshots of the cleaning summary and query outputs if your lecturer expects visual execution evidence. The CRUD demonstration in `04_queries.js` is isolated to `query_demo`; it does not change products, stock or orders.
