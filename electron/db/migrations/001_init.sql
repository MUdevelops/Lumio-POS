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

