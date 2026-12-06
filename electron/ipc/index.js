const { ipcMain } = require("electron");
const { getDb } = require("../db/connection");
const { backupNow } = require("../db/backup");

/**
 * Every feature registers its own handlers here (auth, products, sales ...).
 * Channel naming: "<feature>:<action>". Handlers return plain JSON only.
 */
function registerIpc({ dir }) {
  ipcMain.handle("app:ping", () => ({ ok: true, time: Date.now() }));
  ipcMain.handle("app:schemaVersion", () =>
    getDb().prepare("SELECT MAX(version) AS v FROM schema_migrations").get().v
  );
  ipcMain.handle("backup:now", () => backupNow(getDb(), dir, "manual"));
}

module.exports = { registerIpc };
