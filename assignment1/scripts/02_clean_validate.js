// Standardise, validate, deduplicate, and report. Run after 01_generate_raw_data.js.
const dbx = db.getSiblingDB("footwear_management");
const summary = {};
function normText(v) { return typeof v === "string" ? v.trim() : v; }
function uniqueById(rows, key, label) {
 const seen = new Set(), accepted = [], rejected = [], duplicates = [];
 rows.forEach(r => {
  if (!r || !r[key] || seen.has(r[key])) { rejected.push(r); if (r && r[key] && seen.has(r[key])) duplicates.push(r[key]); return; }
  seen.add(r[key]); accepted.push(r);
 });
 summary[label] = {raw:rows.length, accepted:accepted.length, rejected:rejected.length, duplicates:duplicates.length};
 return accepted;
}
function save(name, rows) { if (rows.length) dbx[name].insertMany(rows); }
const rawSup = dbx.raw_suppliers.find().toArray().map(s => ({...s,name:normText(s.name),city:normText(s.city)}));
let suppliers = uniqueById(rawSup,"supplierId","suppliers").filter(s => s.name && s.city);
suppliers = suppliers.map(s => ({...s,city:s.city.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase()),phone:String(s.phone||""),active:Boolean(s.active)}));
save("clean_suppliers",suppliers);
const supplierIds = new Set(suppliers.map(s=>s.supplierId));

const categoryMap = {"sports":"Sports","sport shoes":"Sports","casual":"Casual","sandals":"Sandals","formal":"Formal","slippers":"Slippers"};
let rawProducts = dbx.raw_products.find().toArray().map(p => ({
 ...p,name:normText(p.name),brand:normText(p.brand),category:categoryMap[String(p.category||"").trim().toLowerCase()]||String(p.category||"").trim(),
 mrp:Number(p.mrp),costPrice:Number(p.costPrice)
}));
let products = uniqueById(rawProducts,"productId","products").filter(p =>
 p.name && p.brand && categoryMap[String(p.category||"").toLowerCase()] &&
 supplierIds.has(p.supplierId) && Number.isFinite(p.mrp) && p.mrp>0 &&
 Number.isFinite(p.costPrice) && p.costPrice>0 && p.costPrice<=p.mrp &&
 Array.isArray(p.sizes) && p.sizes.length>0 && p.sizes.every(z=>Number.isInteger(Number(z))&&Number(z)>=3&&Number(z)<=12)
);
products = products.map(p=>({...p,brand:p.brand.trim().replace(/\b\w/g,c=>c.toUpperCase()),sizes:[...new Set(p.sizes.map(Number))].sort((a,b)=>a-b),active:Boolean(p.active)}));
save("clean_products",products);
const productIds = new Set(products.map(p=>p.productId));

const rawCust = dbx.raw_customers.find().toArray().map(c=>({...c,name:normText(c.name),city:normText(c.city),createdAt:new Date(c.createdAt)}));
let customers = uniqueById(rawCust,"customerId","customers").filter(c=>c.name && c.city && !isNaN(c.createdAt.getTime()) && ["Retail","Online","Wholesale"].includes(c.segment));
customers = customers.map(c=>({...c,city:c.city.toLowerCase().replace(/\b\w/g,x=>x.toUpperCase()),email:c.email?String(c.email).toLowerCase():null}));
save("clean_customers",customers);
const customerIds = new Set(customers.map(c=>c.customerId));

const rawInv = dbx.raw_inventory.find().toArray().map(i=>({...i,size:Number(i.size),quantity:Number(i.quantity),reorderLevel:Number(i.reorderLevel),lastUpdated:new Date(i.lastUpdated)}));
let inventory = uniqueById(rawInv,"inventoryId","inventory").filter(i=>productIds.has(i.productId)&&Number.isInteger(i.size)&&i.size>=3&&i.size<=12&&Number.isInteger(i.quantity)&&i.quantity>=0&&Number.isInteger(i.reorderLevel)&&i.reorderLevel>=0&&!isNaN(i.lastUpdated.getTime()));
inventory = inventory.map(i=>({...i,location:String(i.location).trim(),lastUpdated:i.lastUpdated}));
save("clean_inventory",inventory);

const rawOrders = dbx.raw_orders.find().toArray().map(o=>({...o,orderDate:new Date(o.orderDate)}));
let orders = uniqueById(rawOrders,"orderId","orders");
orders = orders.filter(o=>customerIds.has(o.customerId)&&!isNaN(o.orderDate.getTime())&&["Placed","Packed","Shipped","Delivered","Cancelled"].includes(o.status));
orders = orders.map(o=>{
 const items=(Array.isArray(o.items)?o.items:[]).map(it=>({...it,quantity:Number(it.quantity),unitPrice:Number(it.unitPrice),size:Number(it.size)}))
  .filter(it=>productIds.has(it.productId)&&Number.isInteger(it.quantity)&&it.quantity>0&&Number.isInteger(it.size)&&it.size>=3&&it.size<=12&&Number.isFinite(it.unitPrice)&&it.unitPrice>0);
 return {...o,items};
}).filter(o=>o.items.length>0);
summary.orders.accepted=orders.length;
summary.orders.rejected=summary.orders.raw-orders.length;
save("clean_orders",orders);

const report={generatedAt:new Date(),collections:summary,notes:[
 "Duplicate identifiers are removed after the first occurrence.",
 "Recognised category aliases and text variants are standardised.",
 "Numeric strings are converted to numbers; invalid ranges and broken references are rejected.",
 "Order lines with invalid product references, sizes, quantities, or prices are removed; orders with no valid lines are rejected."
]};
dbx.cleaning_reports.insertOne(report);
print("\n=== CLEANING SUMMARY ===");
Object.keys(summary).forEach(k=>print(k+" => "+JSON.stringify(summary[k])));
print("Cleaning report saved in footwear_management.cleaning_reports");
