// Run after mongoimport:
// mongosh dbms_assignment2 assignment2/scripts/02_load_data.js

const collection = db.retail_lines;

collection.createIndex({ invoiceNo: 1 });
collection.createIndex({ stockCode: 1 });
collection.createIndex({ country: 1, invoiceDate: 1 });
collection.createIndex({ isCancellation: 1, stockCode: 1 });
collection.createIndex({ invoiceDate: 1, quantity: 1, unitPrice: 1 });

print("MongoDB server version: " + db.version());
print("=== COLLECTION COUNT ===");
print(collection.countDocuments({}));

print("\n=== SAMPLE DOCUMENT ===");
printjson(collection.findOne());

print("\n=== REQUIRED FIELD / TYPE VALIDATION ===");
const invalidTypes = collection.countDocuments({
  $or: [
    { invoiceNo: { $exists: false } },
    { stockCode: { $exists: false } },
    { quantity: { $not: { $type: "int" } } },
    { invoiceDate: { $not: { $type: "date" } } },
    { unitPrice: { $not: { $type: "double" } } },
    { isCancellation: { $not: { $type: "bool" } } }
  ]
});
print("Documents with missing required fields or incorrect types: " + invalidTypes);
