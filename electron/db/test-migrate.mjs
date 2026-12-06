// npm run test:db  -> applies every migration to an in-memory DB (Node 22+, no native build needed)
import { DatabaseSync } from "node:sqlite";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { migrate } = require("./migrate.js");

const db = new DatabaseSync(":memory:");
db.exec("PRAGMA foreign_keys = ON");
const applied = migrate(db);
const tables = db.prepare("SELECT COUNT(*) c FROM sqlite_master WHERE type='table'").get().c;
console.log("applied:", applied, "| tables:", tables);

// trigger check: stock ledger keeps stock_levels in sync
db.exec(`INSERT INTO products (id,name,created_at,updated_at) VALUES ('p1','Test',0,0);
INSERT INTO product_variants (id,product_id,created_at,updated_at) VALUES ('v1','p1',0,0);
INSERT INTO stock_movements (id,variant_id,type,qty_delta,created_at) VALUES ('m1','v1','purchase',10,0),('m2','v1','sale',-3,0);`);
const q = db.prepare("SELECT qty FROM stock_levels WHERE variant_id='v1'").get().qty;
if (q !== 7) throw new Error("stock trigger broken: " + q);
if (migrate(db).length) throw new Error("migrations not idempotent");
console.log("stock trigger OK (7) · re-run idempotent OK");
