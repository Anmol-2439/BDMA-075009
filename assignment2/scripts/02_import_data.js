// Import strict Extended JSON Lines using mongosh's built-in cat() and EJSON parser.
const collection = db.getSiblingDB("dbms_assignment2").retail_lines;
const filePath = "/work/assignment2/data/processed/online_retail_clean.jsonl";
const content = cat(filePath);
const lines = content.split(/\r?\n/).filter(line => line.trim().length > 0);
print("Prepared JSONL records: " + lines.length);
collection.drop();
let batch = [];
let imported = 0;
for (const line of lines) {
  batch.push(EJSON.parse(line));
  if (batch.length >= 1000) {
    collection.insertMany(batch, { ordered: false });
    imported += batch.length;
    batch = [];
    if (imported % 50000 === 0) print("Imported " + imported + " records");
  }
}
if (batch.length) {
  collection.insertMany(batch, { ordered: false });
  imported += batch.length;
}
print("IMPORT_COMPLETE: " + imported);
if (imported !== lines.length) throw new Error("Imported count does not match JSONL line count");
