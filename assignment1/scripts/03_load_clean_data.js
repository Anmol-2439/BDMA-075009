// The clean_* collections are the validated application collections.
// This script adds indexes and demonstrates MongoDB schema validation.
const dbx = db.getSiblingDB("footwear_management");
dbx.clean_suppliers.createIndex({supplierId:1},{unique:true});
dbx.clean_products.createIndex({productId:1},{unique:true});
dbx.clean_products.createIndex({supplierId:1});
dbx.clean_customers.createIndex({customerId:1},{unique:true});
dbx.clean_customers.createIndex({city:1,segment:1});
dbx.clean_inventory.createIndex({inventoryId:1},{unique:true});
dbx.clean_inventory.createIndex({productId:1,size:1,location:1},{unique:true});
dbx.clean_inventory.createIndex({quantity:1,reorderLevel:1});
dbx.clean_orders.createIndex({orderId:1},{unique:true});
dbx.clean_orders.createIndex({customerId:1,orderDate:-1});
dbx.clean_orders.createIndex({status:1,orderDate:-1});
print("Indexes created for clean collections.");
print("Collection counts:");
["clean_suppliers","clean_products","clean_customers","clean_inventory","clean_orders"].forEach(n=>print(n+": "+dbx[n].countDocuments()));
