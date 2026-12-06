const path = require("node:path");
const fs = require("node:fs");
const Database = require("better-sqlite3");

let db = null;

function dataDir(app) {
  const dir = path.join(app.getPath("userData"), "data");
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

/** Open the single app database with crash-safe settings. */
function openDb(dir) {
  if (db) return db;
  db = new Database(path.join(dir, "lumio.db"));
  db.pragma("journal_mode = WAL");   // readers never block the cashier
  db.pragma("synchronous = FULL");   // fsync every commit: no data loss on power cut
  db.pragma("foreign_keys = ON");
  db.pragma("busy_timeout = 5000");
  return db;
}

function getDb() {
  if (!db) throw new Error("Database not opened");
  return db;
}

function closeDb() {
  if (db) { db.close(); db = null; }
}

module.exports = { dataDir, openDb, getDb, closeDb };
