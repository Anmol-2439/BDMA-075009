// Reproducible data cleaning and validation. Run after 01_generate_raw_data.js.
const dbx = db.getSiblingDB("footwear_management");
const summary = {};
const cleanNames = ["clean_suppliers","clean_products","clean_customers","clean_inventory","clean_orders","cleaning_reports"];
cleanNames.forEach(name => dbx[name].deleteMany({}));

function plain(doc) { const {_id, ...rest} = doc; return rest; }
function cleanRows(rows, key, label, validate, transform = x => x) {
  const seen = new Set(), accepted = [];
  let duplicates = 0, invalid = 0;
  rows.forEach(source => {
    const row = plain(source);
    if (!row[key] || seen.has(row[key])) { duplicates++; return; }
    seen.add(row[key]);
    if (!validate(row)) { invalid++; return; }
    accepted.push(transform(row));
  });
  summary[label] = {raw: rows.length, accepted: accepted.length,
    rejected: rows.length - accepted.length, duplicates, invalid};
  return accepted;
}
function save(name, rows) { if (rows.length) dbx[name].insertMany(rows); }
function titleCase(value) {
  return String(value).trim().toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
}
function validDate(value) { const d = new Date(value); return !isNaN(d.getTime()) ? d : null; }

const suppliers = cleanRows(
  dbx.raw_suppliers.find().toArray(), "supplierId", "suppliers",
  s => Boolean(s.name && String(s.name).trim() && s.city && String(s.city).trim()),
  s => ({...s, name:String(s.name).trim(), city:titleCase(s.city),
    phone:String(s.phone || ""), active:Boolean(s.active)})
);
save("clean_suppliers", suppliers);
const supplierIds = new Set(suppliers.map(s => s.supplierId));

const categoryMap = {sports:"Sports", "sport shoes":"Sports", casual:"Casual",
  sandals:"Sandals", formal:"Formal", slippers:"Slippers"};
const products = cleanRows(
  dbx.raw_products.find().toArray(), "productId", "products",
  p => {
    const mrp = Number(p.mrp), cost = Number(p.costPrice);
    const category = categoryMap[String(p.category || "").trim().toLowerCase()];
    return Boolean(p.name && String(p.name).trim() && p.brand && String(p.brand).trim() &&
      category && supplierIds.has(p.supplierId) && Number.isFinite(mrp) && mrp > 0 &&
      Number.isFinite(cost) && cost > 0 && cost <= mrp && Array.isArray(p.sizes) &&
      p.sizes.length > 0 && p.sizes.every(s => Number.isInteger(Number(s)) && Number(s) >= 3 && Number(s) <= 12));
  },
  p => ({...p, name:String(p.name).trim(), brand:String(p.brand).trim(),
    category:categoryMap[String(p.category).trim().toLowerCase()],
    mrp:Number(p.mrp), costPrice:Number(p.costPrice),
    sizes:[...new Set(p.sizes.map(Number))].sort((a,b)=>a-b), active:Boolean(p.active)})
);
save("clean_products", products);
const productIds = new Set(products.map(p => p.productId));

const customers = cleanRows(
  dbx.raw_customers.find().toArray(), "customerId", "customers",
  c => Boolean(c.name && String(c.name).trim() && c.city && String(c.city).trim() &&
    validDate(c.createdAt) && ["Retail","Online","Wholesale"].includes(c.segment)),
  c => ({...c, name:String(c.name).trim(), city:titleCase(c.city),
    email:c.email ? String(c.email).trim().toLowerCase() : null,
    createdAt:validDate(c.createdAt)})
);
save("clean_customers", customers);
const customerIds = new Set(customers.map(c => c.customerId));

const inventory = cleanRows(
  dbx.raw_inventory.find().toArray(), "inventoryId", "inventory",
  i => Number.isInteger(Number(i.size)) && Number(i.size) >= 3 && Number(i.size) <= 12 &&
    Number.isInteger(Number(i.quantity)) && Number(i.quantity) >= 0 &&
    Number.isInteger(Number(i.reorderLevel)) && Number(i.reorderLevel) >= 0 &&
    productIds.has(i.productId) && Boolean(i.location && String(i.location).trim()) &&
    Boolean(validDate(i.lastUpdated)),
  i => ({...i, size:Number(i.size), quantity:Number(i.quantity),
    reorderLevel:Number(i.reorderLevel), location:String(i.location).trim(),
    lastUpdated:validDate(i.lastUpdated)})
);
save("clean_inventory", inventory);

const orders = cleanRows(
  dbx.raw_orders.find().toArray(), "orderId", "orders",
  o => customerIds.has(o.customerId) && Boolean(validDate(o.orderDate)) &&
    ["Placed","Packed","Shipped","Delivered","Cancelled"].includes(o.status) &&
    Array.isArray(o.items),
  o => {
    const items = o.items.map(item => ({...item, size:Number(item.size),
      quantity:Number(item.quantity), unitPrice:Number(item.unitPrice)}))
      .filter(item => productIds.has(item.productId) &&
        Number.isInteger(item.size) && item.size >= 3 && item.size <= 12 &&
        Number.isInteger(item.quantity) && item.quantity > 0 &&
        Number.isFinite(item.unitPrice) && item.unitPrice > 0);
    return {...o, orderDate:validDate(o.orderDate), items};
  }
).filter(o => o.items.length > 0);
summary.orders.accepted = orders.length;
summary.orders.rejected = summary.orders.raw - orders.length;
summary.orders.invalid = summary.orders.rejected - summary.orders.duplicates;
save("clean_orders", orders);

const report = {generatedAt:new Date(), collections:summary, notes:[
  "The first occurrence of each business identifier is retained; later duplicates are rejected.",
  "Text and recognised category aliases are standardised; numeric strings are converted to numbers.",
  "Missing required fields, invalid ranges, invalid dates and broken references are rejected.",
  "Invalid order line items are removed; an order with no remaining valid items is rejected."
]};
dbx.cleaning_reports.insertOne(report);
print("\\n=== CLEANING SUMMARY ===");
Object.keys(summary).forEach(name => print(name + " => " + JSON.stringify(summary[name])));
print("Cleaning report saved in footwear_management.cleaning_reports");
