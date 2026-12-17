# Sample MongoDB Documents

These examples reflect the cleaned schema. All values are fictional and generated for the project.

## Supplier — `clean_suppliers`

```javascript
{
  supplierId: "SUP-001",
  name: "Northstar Footwear Supply",
  city: "Delhi",
  phone: "9810000001",
  active: true
}
```

## Product — `clean_products`

```javascript
{
  productId: "PRD-001",
  name: "Everyday Runner",
  brand: "AeroStep",
  category: "Sports",
  gender: "Unisex",
  supplierId: "SUP-001",
  mrp: 2499,
  costPrice: 1250,
  sizes: [6, 7, 8, 9, 10],
  active: true
}
```

## Customer — `clean_customers`

```javascript
{
  customerId: "CUS-001",
  name: "Aarav Mehta",
  city: "Delhi",
  email: "aarav@example.test",
  segment: "Retail",
  createdAt: ISODate("2026-01-12T00:00:00.000Z")
}
```

## Inventory — `clean_inventory`

```javascript
{
  inventoryId: "INV-0003",
  productId: "PRD-001",
  size: 8,
  location: "Delhi Store",
  quantity: 10,
  reorderLevel: 8,
  lastUpdated: ISODate("2026-11-03T00:00:00.000Z")
}
```

## Order — `clean_orders`

```javascript
{
  orderId: "ORD-0001",
  customerId: "CUS-001",
  orderDate: ISODate("2026-01-03T00:00:00.000Z"),
  status: "Placed",
  channel: "Store",
  items: [
    {
      productId: "PRD-001",
      size: 7,
      quantity: 2,
      unitPrice: 2299
    }
  ]
}
```

## How to read the relationships
- `products.supplierId` links a product to `suppliers.supplierId`.
- `inventory.productId` links a size/location stock record to `products.productId`.
- `orders.customerId` links an order to `customers.customerId`.
- Each embedded order line's `productId` links to `products.productId`; quantity, size and unit price are stored on the transaction line to preserve what was sold.
