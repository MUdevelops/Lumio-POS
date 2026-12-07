const { tx } = require("../core/tx");
const { ROLE_PERMISSIONS } = require("../features/auth/permissions");

/** Idempotent defaults, run on every start (after migrations). */
function ensureDefaults(db) {
  tx(db, () => {
    db.exec("DELETE FROM role_permissions"); // roles are fixed in code; per-user changes live in user_permission_overrides
    const ins = db.prepare("INSERT INTO role_permissions (role, permission) VALUES (?, ?)");
    for (const [role, perms] of Object.entries(ROLE_PERMISSIONS)) for (const p of perms) ins.run(role, p);
    const counter = db.prepare("INSERT OR IGNORE INTO counters (key, value) VALUES (?, 0)");
    for (const k of ["receipt_no", "po_no"]) counter.run(k);
  });
}
module.exports = { ensureDefaults };
