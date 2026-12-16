# Data Dictionary

All field names use camelCase. Dates are stored as BSON Date values in the clean database. Currency is Indian rupees (INR). Quantities are whole pairs/units.

## suppliers

| Field | Type | Meaning / unit | Allowed values / validation | Missing allowed? |
|---|---|---|---|---|
| `supplierId` | String | Unique supplier key | `SUP-` plus digits; unique | No |
| `name` | String | Supplier trading name | Non-empty, trimmed | No |
| `city` | String | Supplier city | Standardised city text | No |
| `phone` | String | Contact number | Digits/optional country code; stored as string | Yes |
| `active` | Boolean | Whether supplier is active | `true` / `false` | No |

## products

| Field | Type | Meaning / unit | Allowed values / validation | Missing allowed? |
|---|---|---|---|---|
| `productId` | String | Unique product key | `PRD-` plus digits; unique | No |
| `name` | String | Product/style name | Non-empty, trimmed | No |
| `brand` | String | Brand label | Non-empty, standardised | No |
| `category` | String | Footwear category | Casual, Sports, Sandals, Formal, Slippers | No |
| `gender` | String | Intended segment | Men, Women, Unisex, Kids | No |
| `supplierId` | String | Supplier reference | Must match a supplier | No |
| `mrp` | Number | Maximum retail price | INR; greater than 0 | No |
| `costPrice` | Number | Procurement cost | INR; greater than 0 and less than/equal to MRP | No |
| `sizes` | Array of Numbers | Available size variants | UK sizes 3–12, unique within product | No |
| `active` | Boolean | Product currently listed | `true` / `false` | No |

## customers

| Field | Type | Meaning / unit | Allowed values / validation | Missing allowed? |
|---|---|---|---|---|
| `customerId` | String | Unique customer key | `CUS-` plus digits; unique | No |
| `name` | String | Customer name | Non-empty, trimmed | No |
| `city` | String | Customer city | Standardised text | No |
| `email` | String | Contact email | Basic email format | Yes |
| `segment` | String | Customer segment | Retail, Online, Wholesale | No |
| `createdAt` | Date | Customer creation date | Valid date | No |

## inventory

| Field | Type | Meaning / unit | Allowed values / validation | Missing allowed? |
|---|---|---|---|---|
| `inventoryId` | String | Unique stock-record key | `INV-` plus digits; unique | No |
| `productId` | String | Product reference | Must match a product | No |
| `size` | Number | UK shoe size | 3–12 | No |
| `location` | String | Store/warehouse | Non-empty standardised location | No |
| `quantity` | Number | Available pairs | Integer, zero or higher | No |
| `reorderLevel` | Number | Minimum desired stock | Integer, zero or higher | No |
| `lastUpdated` | Date | Last stock update | Valid date | No |

## orders

| Field | Type | Meaning / unit | Allowed values / validation | Missing allowed? |
|---|---|---|---|---|
| `orderId` | String | Unique order key | `ORD-` plus digits; unique | No |
| `customerId` | String | Customer reference | Must match a customer | No |
| `orderDate` | Date | Order placement date | Valid date | No |
| `status` | String | Order lifecycle state | Placed, Packed, Shipped, Delivered, Cancelled | No |
| `channel` | String | Sales channel | Store, Website, Marketplace | No |
| `items` | Array | Purchased line items | At least one valid item | No |
| `items[].productId` | String | Product reference | Must match a product | No |
| `items[].size` | Number | UK size purchased | 3–12 | No |
| `items[].quantity` | Number | Pairs purchased | Positive integer | No |
| `items[].unitPrice` | Number | Selling price per pair | INR; greater than 0 | No |

## raw collections

The `raw_*` collections intentionally contain some defects for the cleaning exercise. They are staging collections, not the final application schema. Defects include duplicate identifiers, missing required fields, inconsistent category/brand/city casing, numeric values stored as strings, invalid negative quantities, and broken references. The cleaning script records how each is handled.
