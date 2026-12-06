-- Lumio POS · migration 001 · initial schema (SQLite via better-sqlite3)
-- Conventions: ids = TEXT (UUIDv7, sync-friendly) · money = INTEGER minor units (paisa/cents)
-- qty = REAL (3 dp) · times = INTEGER epoch ms UTC · soft delete via deleted_at
-- Pragmas (set on every connection, in connection.js):
--   journal_mode=WAL; synchronous=FULL; foreign_keys=ON; busy_timeout=5000;

CREATE TABLE schema_migrations (version INTEGER PRIMARY KEY, name TEXT NOT NULL, applied_at INTEGER NOT NULL);

