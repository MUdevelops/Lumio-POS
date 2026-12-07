const { handle } = require("./handle");
const { getDb } = require("../db/connection");
const { backupNow } = require("../db/backup");
const { registerAuthIpc } = require("../features/auth/ipc");
const { registerStaffIpc } = require("../features/staff/ipc");

/**
 * Every feature registers its own handlers here (products, sales ...).
 * Channel naming: "<feature>:<action>". Handlers return plain JSON only.
 */
function registerIpc({ dir }) {
  handle("app:ping", { public: true }, () => ({ time: Date.now() }));
  handle("app:schemaVersion", { public: true }, () => getDb().prepare("SELECT MAX(version) AS v FROM schema_migrations").get().v);
  handle("backup:now", { perm: "backup.manage" }, () => backupNow(getDb(), dir, "manual"));
  registerAuthIpc();
  registerStaffIpc();
}

module.exports = { registerIpc };
