// Deterministic synthetic source data. Run with: mongosh --file scripts/01_generate_raw_data.js
const dbx = db.getSiblingDB("footwear_management");
["raw_suppliers","raw_products","raw_customers","raw_inventory","raw_orders","clean_suppliers","clean_products","clean_customers","clean_inventory","clean_orders","cleaning_reports"].forEach(n => dbx[n].drop());

const suppliers = [
 {supplierId:"SUP-001",name:"Northstar Footwear Supply",city:"Delhi",phone:"9810000001",active:true},
 {supplierId:"SUP-002",name:"Stride Distributors",city:"Agra",phone:"9810000002",active:true},
 {supplierId:"SUP-003",name:"Urban Sole Traders",city:"Kanpur",phone:"9810000003",active:true},
 {supplierId:"SUP-004",name:"Comfort Walk Wholesale",city:"Jaipur",phone:"9810000004",active:true}
];
dbx.raw_suppliers.insertMany(suppliers.concat([{...suppliers[1]}]));

const products = [
 {productId:"PRD-001",name:"Everyday Runner",brand:"AeroStep",category:"Sports",gender:"Unisex",supplierId:"SUP-001",mrp:2499,costPrice:1250,sizes:[6,7,8,9,10],active:true},
 {productId:"PRD-002",name:"City Flex Sneaker",brand:"UrbanMove",category:"Casual",gender:"Men",supplierId:"SUP-002",mrp:"2199",costPrice:"1050",sizes:[6,7,8,9,10,11],active:true},
 {productId:"PRD-003",name:"Classic Office Lace-up",brand:"Regent",category:"Formal",gender:"Men",supplierId:"SUP-003",mrp:3299,costPrice:1700,sizes:[7,8,9,10,11],active:true},
 {productId:"PRD-004",name:"Daily Comfort Sandal",brand:"SoleEase",category:"sandals",gender:"Women",supplierId:"SUP-004",mrp:1299,costPrice:560,sizes:[4,5,6,7,8],active:true},
 {productId:"PRD-005",name:"Kids Play Shoe",brand:"AeroStep",category:"Sport Shoes",gender:"Kids",supplierId:"SUP-001",mrp:1599,costPrice:720,sizes:[3,4,5,6],active:true},
 {productId:"PRD-006",name:"Home Soft Slipper",brand:"ComfortCo",category:"Slippers",gender:"Unisex",supplierId:"SUP-004",mrp:499,costPrice:180,sizes:[5,6,7,8,9,10],active:true},
 {productId:"PRD-007",name:"Trail Grip Shoe",brand:"AeroStep",category:"SPORTS",gender:"Unisex",supplierId:"SUP-001",mrp:2899,costPrice:1420,sizes:[7,8,9,10,11,12],active:true},
 {productId:"PRD-008",name:"Weekend Slip-on",brand:"UrbanMove",category:"casual",gender:"Women",supplierId:"SUP-002",mrp:1899,costPrice:900,sizes:[5,6,7,8,9],active:true},
 {productId:"PRD-009",name:"",brand:"NoName",category:"Casual",gender:"Men",supplierId:"SUP-002",mrp:999,costPrice:400,sizes:[7,8],active:true},
 {productId:"PRD-010",name:"Broken Supplier Shoe",brand:"TestBrand",category:"Casual",gender:"Men",supplierId:"SUP-999",mrp:999,costPrice:400,sizes:[7,8],active:true}
];
dbx.raw_products.insertMany(products.concat([{...products[0]}]));

const customers = [
 {customerId:"CUS-001",name:"Aarav Mehta",city:"Delhi",email:"aarav@example.test",segment:"Retail",createdAt:"2026-01-12"},
 {customerId:"CUS-002",name:"Diya Sharma",city:"delhi",email:"diya@example.test",segment:"Online",createdAt:"2026-02-08"},
 {customerId:"CUS-003",name:"Kabir Singh",city:"Noida",email:"kabir@example.test",segment:"Retail",createdAt:"2026-03-15"},
 {customerId:"CUS-004",name:"Meera Gupta",city:"Gurugram",email:"meera@example.test",segment:"Wholesale",createdAt:"2026-04-02"},
 {customerId:"CUS-005",name:"Rohan Verma",city:"Agra",email:"rohan@example.test",segment:"Online",createdAt:"2026-04-18"},
 {customerId:"CUS-006",name:"Anaya Kapoor",city:"Jaipur",email:"anaya@example.test",segment:"Retail",createdAt:"2026-05-01"},
 {customerId:"CUS-007",name:"Ishaan Rao",city:"Noida",email:"ishaan@example.test",segment:"Wholesale",createdAt:"2026-05-20"},
 {customerId:"CUS-008",name:"Sara Khan",city:"Delhi",email:"sara@example.test",segment:"Online",createdAt:"2026-06-11"},
 {customerId:"CUS-009",name:"",city:"Delhi",email:"bad@example.test",segment:"Retail",createdAt:"2026-06-11"}
];
dbx.raw_customers.insertMany(customers.concat([{...customers[0]}]));

const inventory = [];
let seq = 1;
products.slice(0,8).forEach((p,pi) => p.sizes.forEach((size,si) => inventory.push({
 inventoryId:"INV-"+String(seq++).padStart(4,"0"),productId:p.productId,size,location:(si%2===0?"Delhi Store":"Noida Store"),
 quantity:((pi+si*2)%7===0?0:((pi*3+si*4)%24)+2),reorderLevel:8,lastUpdated:"2026-11-"+String((pi+si)%27+1).padStart(2,"0")
})));
inventory[0].quantity = "-3"; // invalid negative quantity represented as text
inventory[1].size = 99; // invalid size
inventory.push({...inventory[2],inventoryId:"INV-0003"}); // duplicate identifier
inventory.push({inventoryId:"INV-9999",productId:"PRD-999",size:8,location:"Delhi Store",quantity:5,reorderLevel:8,lastUpdated:"2026-11-10"});
dbx.raw_inventory.insertMany(inventory);

const orders = [];
const statuses = ["Placed","Packed","Shipped","Delivered","Cancelled"];
for (let i=1;i<=12;i++) {
 const customerNo=((i-1)%8)+1, productNo=((i-1)%8)+1;
 orders.push({
  orderId:"ORD-"+String(i).padStart(4,"0"),customerId:"CUS-"+String(customerNo).padStart(3,"0"),
  orderDate:"2026-"+String(((i-1)%6)+1).padStart(2,"0")+"-"+String((i*2)%27+1).padStart(2,"0"),
  status:statuses[(i-1)%5],channel:["Store","Website","Marketplace"][(i-1)%3],
  items:[{productId:"PRD-"+String(productNo).padStart(3,"0"),size:[6,7,8,9,10][i%5],quantity:(i%3)+1,unitPrice:[2299,1999,2999,1199,1499,449,2699,1799][productNo-1]}]
 });
}
orders[2].items[0].quantity = "2"; // convertible numeric string
orders[4].items[0].unitPrice = -100; // invalid line item
orders[6].customerId = "CUS-999"; // broken customer reference
orders[8].items[0].productId = "PRD-999"; // broken product reference
orders[10].orderDate = "not-a-date";
dbx.raw_orders.insertMany(orders.concat([{...orders[0]}]));

print("Raw synthetic collections generated.");
["raw_suppliers","raw_products","raw_customers","raw_inventory","raw_orders"].forEach(n => print(n+": "+dbx[n].countDocuments()));
