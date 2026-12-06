-- Lumio POS · migration 001 · initial schema (SQLite via better-sqlite3)
-- Conventions: ids = TEXT (UUIDv7, sync-friendly) · money = INTEGER minor units (paisa/cents)
-- qty = REAL (3 dp) · times = INTEGER epoch ms UTC · soft delete via deleted_at
-- Pragmas (set on every connection, in connection.js):
--   journal_mode=WAL; synchronous=FULL; foreign_keys=ON; busy_timeout=5000;

CREATE TABLE schema_migrations (version INTEGER PRIMARY KEY, name TEXT NOT NULL, applied_at INTEGER NOT NULL);

/* ---------- Settings & business ---------- */
CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at INTEGER NOT NULL);  -- JSON values
CREATE TABLE business (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  name TEXT NOT NULL, preset TEXT NOT NULL DEFAULT 'retail'
    CHECK (preset IN ('retail','restaurant','pharmacy','salon','custom')),
  phone TEXT, email TEXT, address TEXT, tax_number TEXT, logo_path TEXT,
  currency_code TEXT NOT NULL DEFAULT 'PKR', currency_symbol TEXT NOT NULL DEFAULT 'Rs',
  currency_decimals INTEGER NOT NULL DEFAULT 0, prices_include_tax INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL
);
CREATE TABLE feature_flags (key TEXT PRIMARY KEY, enabled INTEGER NOT NULL DEFAULT 0);  -- expiry, batches, tables, services, loyalty…
CREATE TABLE tax_rates (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, rate_bp INTEGER NOT NULL,  -- 1700 = 17.00%
  is_default INTEGER NOT NULL DEFAULT 0, active INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE receipt_templates (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, paper TEXT NOT NULL CHECK (paper IN ('80mm','58mm','a4')),
  header TEXT, footer TEXT, show_logo INTEGER NOT NULL DEFAULT 1, show_tax_breakdown INTEGER NOT NULL DEFAULT 1,
  config TEXT, is_default INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE counters (key TEXT PRIMARY KEY, value INTEGER NOT NULL);  -- receipt_no, po_no… (incremented in-transaction)

/* ---------- Auth & staff ---------- */
CREATE TABLE users (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, username TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL CHECK (role IN ('admin','manager','cashier')),
  pin_hash TEXT NOT NULL, pin_salt TEXT NOT NULL,
  failed_attempts INTEGER NOT NULL DEFAULT 0, locked_until INTEGER,
  active INTEGER NOT NULL DEFAULT 1, last_login_at INTEGER,
  created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL, deleted_at INTEGER
);
CREATE TABLE role_permissions (role TEXT NOT NULL, permission TEXT NOT NULL, PRIMARY KEY (role, permission));
CREATE TABLE user_permission_overrides (user_id TEXT NOT NULL REFERENCES users(id), permission TEXT NOT NULL, allowed INTEGER NOT NULL, PRIMARY KEY (user_id, permission));
CREATE TABLE audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT, user_id TEXT REFERENCES users(id), action TEXT NOT NULL,
  entity TEXT, entity_id TEXT, details TEXT, created_at INTEGER NOT NULL
);

/* ---------- Catalog ---------- */
CREATE TABLE categories (
  id TEXT PRIMARY KEY, parent_id TEXT REFERENCES categories(id), name TEXT NOT NULL,
  color TEXT, sort INTEGER NOT NULL DEFAULT 0, active INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL, deleted_at INTEGER
);
CREATE TABLE products (
  id TEXT PRIMARY KEY, category_id TEXT REFERENCES categories(id), name TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'item' CHECK (kind IN ('item','service')),   -- salon services = no stock
  unit TEXT NOT NULL DEFAULT 'pcs', tax_rate_id TEXT REFERENCES tax_rates(id),
  track_stock INTEGER NOT NULL DEFAULT 1, track_expiry INTEGER NOT NULL DEFAULT 0,
  has_variants INTEGER NOT NULL DEFAULT 0, image_path TEXT, description TEXT,
  active INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL, deleted_at INTEGER
);
-- Every product has >= 1 variant (a "default" one). Variants are what get sold and stocked.
CREATE TABLE product_variants (
  id TEXT PRIMARY KEY, product_id TEXT NOT NULL REFERENCES products(id),
  name TEXT, sku TEXT UNIQUE, barcode TEXT UNIQUE, attributes TEXT,       -- JSON {size:"L",color:"Red"}
  cost INTEGER NOT NULL DEFAULT 0, price INTEGER NOT NULL DEFAULT 0,
  min_stock REAL NOT NULL DEFAULT 0, is_default INTEGER NOT NULL DEFAULT 0, active INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL, deleted_at INTEGER
);
CREATE INDEX idx_variants_product ON product_variants(product_id);
CREATE TABLE stock_batches (                                              -- only used when track_expiry = 1
  id TEXT PRIMARY KEY, variant_id TEXT NOT NULL REFERENCES product_variants(id),
  batch_no TEXT, expiry_date TEXT, qty REAL NOT NULL DEFAULT 0, cost INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL
);
CREATE INDEX idx_batches_expiry ON stock_batches(expiry_date);

/* ---------- Stock ledger (source of truth) + cached levels ---------- */
CREATE TABLE stock_movements (
  id TEXT PRIMARY KEY, variant_id TEXT NOT NULL REFERENCES product_variants(id),
  batch_id TEXT REFERENCES stock_batches(id),
  type TEXT NOT NULL CHECK (type IN ('opening','purchase','sale','return_in','return_out','adjustment','wastage')),
  qty_delta REAL NOT NULL, unit_cost INTEGER, ref_type TEXT, ref_id TEXT, note TEXT,
  user_id TEXT REFERENCES users(id), created_at INTEGER NOT NULL
);
CREATE INDEX idx_movements_variant ON stock_movements(variant_id, created_at);
CREATE TABLE stock_levels (variant_id TEXT PRIMARY KEY REFERENCES product_variants(id), qty REAL NOT NULL DEFAULT 0);
CREATE TRIGGER trg_stock_levels AFTER INSERT ON stock_movements BEGIN
  INSERT INTO stock_levels (variant_id, qty) VALUES (NEW.variant_id, NEW.qty_delta)
  ON CONFLICT(variant_id) DO UPDATE SET qty = qty + NEW.qty_delta;
END;

/* ---------- Customers & loyalty ---------- */
CREATE TABLE customers (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, phone TEXT, email TEXT, address TEXT, notes TEXT,
  credit_limit INTEGER NOT NULL DEFAULT 0, active INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL, deleted_at INTEGER
);
CREATE INDEX idx_customers_phone ON customers(phone);
CREATE TABLE customer_ledger (                                            -- udhaar: +amount = customer owes, -amount = paid
  id TEXT PRIMARY KEY, customer_id TEXT NOT NULL REFERENCES customers(id),
  type TEXT NOT NULL CHECK (type IN ('credit_sale','payment','return','adjustment')),
  amount INTEGER NOT NULL, ref_type TEXT, ref_id TEXT, note TEXT, user_id TEXT REFERENCES users(id), created_at INTEGER NOT NULL
);
CREATE INDEX idx_cust_ledger ON customer_ledger(customer_id, created_at);
CREATE TABLE loyalty_ledger (
  id TEXT PRIMARY KEY, customer_id TEXT NOT NULL REFERENCES customers(id),
  points_delta INTEGER NOT NULL, ref_type TEXT, ref_id TEXT, note TEXT, created_at INTEGER NOT NULL
);
CREATE VIEW customer_balances AS
  SELECT c.id AS customer_id, COALESCE(SUM(l.amount),0) AS balance FROM customers c LEFT JOIN customer_ledger l ON l.customer_id = c.id GROUP BY c.id;
CREATE VIEW customer_points AS
  SELECT c.id AS customer_id, COALESCE(SUM(p.points_delta),0) AS points FROM customers c LEFT JOIN loyalty_ledger p ON p.customer_id = c.id GROUP BY c.id;

/* ---------- Suppliers & purchasing ---------- */
CREATE TABLE suppliers (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, contact_name TEXT, phone TEXT, email TEXT, address TEXT, notes TEXT,
  active INTEGER NOT NULL DEFAULT 1, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL, deleted_at INTEGER
);
CREATE TABLE purchase_orders (
  id TEXT PRIMARY KEY, po_no TEXT NOT NULL UNIQUE, supplier_id TEXT NOT NULL REFERENCES suppliers(id),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','ordered','partial','received','cancelled')),
  ordered_at INTEGER, expected_at INTEGER, received_at INTEGER,
  subtotal INTEGER NOT NULL DEFAULT 0, tax_total INTEGER NOT NULL DEFAULT 0, total INTEGER NOT NULL DEFAULT 0,
  note TEXT, user_id TEXT REFERENCES users(id), created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL
);
CREATE TABLE purchase_order_items (
  id TEXT PRIMARY KEY, po_id TEXT NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,
  variant_id TEXT NOT NULL REFERENCES product_variants(id),
  qty_ordered REAL NOT NULL, qty_received REAL NOT NULL DEFAULT 0, unit_cost INTEGER NOT NULL,
  batch_no TEXT, expiry_date TEXT
);
CREATE TABLE supplier_ledger (                                            -- +amount = we owe supplier, -amount = we paid
  id TEXT PRIMARY KEY, supplier_id TEXT NOT NULL REFERENCES suppliers(id),
  type TEXT NOT NULL CHECK (type IN ('purchase','payment','return','adjustment')),
  amount INTEGER NOT NULL, method TEXT, ref_type TEXT, ref_id TEXT, note TEXT, user_id TEXT REFERENCES users(id), created_at INTEGER NOT NULL
);
CREATE INDEX idx_sup_ledger ON supplier_ledger(supplier_id, created_at);

/* ---------- Cash register ---------- */
CREATE TABLE shifts (
  id TEXT PRIMARY KEY, opened_by TEXT NOT NULL REFERENCES users(id), opened_at INTEGER NOT NULL, opening_cash INTEGER NOT NULL DEFAULT 0,
  closed_by TEXT REFERENCES users(id), closed_at INTEGER, expected_cash INTEGER, counted_cash INTEGER, difference INTEGER,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','closed')), note TEXT
);
CREATE UNIQUE INDEX idx_one_open_shift ON shifts(status) WHERE status = 'open';   -- one open register at a time
CREATE TABLE cash_movements (
  id TEXT PRIMARY KEY, shift_id TEXT NOT NULL REFERENCES shifts(id),
  type TEXT NOT NULL CHECK (type IN ('expense','cash_in','cash_out')),
  amount INTEGER NOT NULL, category TEXT, note TEXT, user_id TEXT REFERENCES users(id), created_at INTEGER NOT NULL
);

/* ---------- Sales ---------- */
CREATE TABLE sales (
  id TEXT PRIMARY KEY, receipt_no TEXT UNIQUE,                              -- assigned on completion
  type TEXT NOT NULL DEFAULT 'sale' CHECK (type IN ('sale','return')),
  status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('held','completed','voided')),
  original_sale_id TEXT REFERENCES sales(id),                               -- for returns
  shift_id TEXT REFERENCES shifts(id), customer_id TEXT REFERENCES customers(id), user_id TEXT NOT NULL REFERENCES users(id),
  subtotal INTEGER NOT NULL DEFAULT 0, discount_total INTEGER NOT NULL DEFAULT 0,
  tax_total INTEGER NOT NULL DEFAULT 0, total INTEGER NOT NULL DEFAULT 0,
  paid_total INTEGER NOT NULL DEFAULT 0, change_due INTEGER NOT NULL DEFAULT 0,
  hold_label TEXT, note TEXT, created_at INTEGER NOT NULL, completed_at INTEGER
);
CREATE INDEX idx_sales_date ON sales(completed_at); CREATE INDEX idx_sales_customer ON sales(customer_id); CREATE INDEX idx_sales_status ON sales(status);
CREATE TABLE sale_items (
  id TEXT PRIMARY KEY, sale_id TEXT NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
  variant_id TEXT NOT NULL REFERENCES product_variants(id), batch_id TEXT REFERENCES stock_batches(id),
  name TEXT NOT NULL, sku TEXT,                                             -- snapshots, receipts never change retroactively
  qty REAL NOT NULL, unit_price INTEGER NOT NULL, unit_cost INTEGER NOT NULL DEFAULT 0,
  discount INTEGER NOT NULL DEFAULT 0, tax_rate_bp INTEGER NOT NULL DEFAULT 0, tax_amount INTEGER NOT NULL DEFAULT 0,
  line_total INTEGER NOT NULL
);
CREATE INDEX idx_sale_items_sale ON sale_items(sale_id); CREATE INDEX idx_sale_items_variant ON sale_items(variant_id);
CREATE TABLE payments (                                                   -- split payments = multiple rows
  id TEXT PRIMARY KEY, sale_id TEXT NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
  method TEXT NOT NULL CHECK (method IN ('cash','card','credit','other')),
  amount INTEGER NOT NULL, reference TEXT, created_at INTEGER NOT NULL
);
CREATE INDEX idx_payments_sale ON payments(sale_id);

/* ---------- Backup & sync ---------- */
CREATE TABLE backups_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL CHECK (kind IN ('auto','manual','pre-migration','cloud')),
  path TEXT NOT NULL, size_bytes INTEGER, status TEXT NOT NULL, created_at INTEGER NOT NULL
);
CREATE TABLE sync_outbox (                                                -- optional cloud sync queue
  id INTEGER PRIMARY KEY AUTOINCREMENT, entity TEXT NOT NULL, entity_id TEXT NOT NULL,
  op TEXT NOT NULL CHECK (op IN ('upsert','delete')), payload TEXT, attempts INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL, synced_at INTEGER
);
CREATE INDEX idx_outbox_pending ON sync_outbox(synced_at) WHERE synced_at IS NULL;
CREATE TABLE sync_state (key TEXT PRIMARY KEY, value TEXT);
