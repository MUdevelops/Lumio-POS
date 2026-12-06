const fs = require("node:fs");
const path = require("node:path");

/**
 * Applies migrations/NNN_name.sql in order, each inside its own transaction.
 * Uses only exec/prepare so it works with better-sqlite3.
 * `beforeMigrate(pendingList)` lets the caller take a backup first.
 */
function migrate(db, dir = path.join(__dirname, "migrations"), beforeMigrate) {
  db.exec(
    "CREATE TABLE IF NOT EXISTS schema_migrations (version INTEGER PRIMARY KEY, name TEXT NOT NULL, applied_at INTEGER NOT NULL)"
  );
  const done = new Set(db.prepare("SELECT version FROM schema_migrations").all().map((r) => r.version));

  const pending = fs
    .readdirSync(dir)
    .filter((f) => /^\d+_.+\.sql$/.test(f))
    .sort()
    .map((f) => ({ version: parseInt(f, 10), name: f.replace(/^\d+_|\.sql$/g, ""), file: path.join(dir, f) }))
    .filter((m) => !done.has(m.version));

  if (!pending.length) return [];
  if (beforeMigrate && done.size > 0) beforeMigrate(pending);

  for (const m of pending) {
    const sql = fs.readFileSync(m.file, "utf8");
    db.exec("BEGIN");
    try {
      // 001 creates schema_migrations itself; make that idempotent
      db.exec(sql.replace(/CREATE TABLE schema_migrations/i, "CREATE TABLE IF NOT EXISTS schema_migrations"));
      db.prepare("INSERT OR IGNORE INTO schema_migrations (version, name, applied_at) VALUES (?,?,?)").run(m.version, m.name, Date.now());
      db.exec("COMMIT");
    } catch (err) {
      db.exec("ROLLBACK");
      throw new Error(`Migration ${m.version}_${m.name} failed: ${err.message}`);
    }
  }
  return pending.map((m) => m.version);
}

module.exports = { migrate };
