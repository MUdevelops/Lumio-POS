const fs = require("node:fs");
const path = require("node:path");

const KEEP_AUTO = 14; // rolling daily copies

/** Consistent hot backup via SQLite's online backup API (safe while the app is running). */
async function backupNow(db, dir, kind = "auto") {
  const backupDir = path.join(dir, "backups");
  fs.mkdirSync(backupDir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:T]/g, "-").slice(0, 19);
  const file = path.join(backupDir, `lumio-${kind}-${stamp}.db`);
  try {
    await db.backup(file);
    const size = fs.statSync(file).size;
    db.prepare("INSERT INTO backups_log (kind, path, size_bytes, status, created_at) VALUES (?,?,?,?,?)").run(kind, file, size, "ok", Date.now());
    prune(backupDir);
    return { ok: true, file, size };
  } catch (err) {
    db.prepare("INSERT INTO backups_log (kind, path, size_bytes, status, created_at) VALUES (?,?,?,?,?)").run(kind, file, 0, "failed: " + err.message, Date.now());
    return { ok: false, error: err.message };
  }
}

function prune(backupDir) {
  const autos = fs.readdirSync(backupDir).filter((f) => f.startsWith("lumio-auto-")).sort().reverse();
  autos.slice(KEEP_AUTO).forEach((f) => fs.rmSync(path.join(backupDir, f), { force: true }));
}

/** Start the scheduler: one backup at launch + every `hours`. */
function scheduleBackups(db, dir, hours = 6) {
  backupNow(db, dir, "auto");
  return setInterval(() => backupNow(db, dir, "auto"), hours * 3600 * 1000);
}

module.exports = { backupNow, scheduleBackups };
