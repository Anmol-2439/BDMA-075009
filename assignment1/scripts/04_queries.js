// Run after 03_load_clean_data.js. Examples use mongosh syntax.
const dbx = db.getSiblingDB("footwear_management");
print("\n1) Products in the Sports category");
dbx.clean_products.find({category:"Sports"},{_id:0,productId:1,name:1,brand:1,mrp:1}).sort({mrp:-1}).forEach(printjson);

print("\n2) Products priced below INR 2,000 (projection + sorting)");
dbx.clean_products.find({mrp:{$lt:2000}},{_id:0,name:1,category:1,mrp:1}).sort({mrp:1}).forEach(printjson);

print("\n3) Count products by category");
dbx.clean_products.aggregate([{$group:{_id:"$category",productCount:{$sum:1}}},{$sort:{productCount:-1}}]).forEach(printjson);

print("\n4) Low-stock inventory rows");
dbx.clean_inventory.find({$expr:{$lte:["$quantity","$reorderLevel"]}},{_id:0,productId:1,size:1,location:1,quantity:1,reorderLevel:1}).sort({quantity:1}).forEach(printjson);

print("\n5) Inventory joined to product names");
dbx.clean_inventory.aggregate([
 {$lookup:{from:"clean_products",localField:"productId",foreignField:"productId",as:"product"}},
 {$unwind:"$product"},
 {$project:{_id:0,productId:1,productName:"$product.name",category:"$product.category",size:1,location:1,quantity:1,reorderLevel:1}},
 {$sort:{quantity:1}}
]).forEach(printjson);

print("\n6) Orders joined to customer names and total order value");
dbx.clean_orders.aggregate([
 {$lookup:{from:"clean_customers",localField:"customerId",foreignField:"customerId",as:"customer"}},
 {$unwind:"$customer"},
 {$addFields:{orderValue:{$sum:{$map:{input:"$items",as:"line",in:{$multiply:["$$line.quantity","$$line.unitPrice"]}}}}}},
 {$project:{_id:0,orderId:1,customerName:"$customer.name",orderDate:1,status:1,orderValue:1}},
 {$sort:{orderDate:-1}}
]).forEach(printjson);

print("\n7) Monthly revenue from non-cancelled orders");
dbx.clean_orders.aggregate([
 {$match:{status:{$ne:"Cancelled"}}},
 {$unwind:"$items"},
 {$group:{_id:{$dateToString:{format:"%Y-%m",date:"$orderDate"}},revenue:{$sum:{$multiply:["$items.quantity","$items.unitPrice"]}},pairsSold:{$sum:"$items.quantity"}}},
 {$sort:{_id:1}}
]).forEach(printjson);

print("\n8) Count customers by segment");
dbx.clean_customers.aggregate([{$group:{_id:"$segment",customers:{$sum:1}}},{$sort:{customers:-1}}]).forEach(printjson);

print("\n9) Distinct sizes held for active products");
printjson(dbx.clean_products.aggregate([{$unwind:"$sizes"},{$group:{_id:"$sizes"}},{$sort:{_id:1}}]).toArray());

print("\n10) Explain plan for low-stock lookup (inspect IXSCAN/COLLSCAN and executionStats)");
printjson(dbx.clean_inventory.find({$expr:{$lte:["$quantity","$reorderLevel"]}}).explain("executionStats"));

print("\n11) Update example: increment one inventory record by two pairs");
const target=dbx.clean_inventory.findOne({});
if(target) printjson(dbx.clean_inventory.updateOne({_id:target._id},{$inc:{quantity:2},$set:{lastUpdated:new Date()}}));

print("\n12) Delete example in a safe demonstration collection");
dbx.query_demo.deleteMany({});
dbx.query_demo.insertOne({demoId:"DEMO-1",note:"Temporary document for delete example"});
printjson(dbx.query_demo.deleteOne({demoId:"DEMO-1"}));
