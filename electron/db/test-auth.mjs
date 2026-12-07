// npm run test:auth -> exercises setup, login, lockout, permissions and staff rules on an in-memory DB
import { DatabaseSync } from "node:sqlite";
import { createRequire } from "node:module";
import assert from "node:assert/strict";
const require = createRequire(import.meta.url);
const { migrate } = require("./migrate.js");
const { ensureDefaults } = require("./seed.js");
const auth = require("../features/auth/service.js");
const staff = require("../features/staff/service.js");
const session = require("../features/auth/session.js");

const db = new DatabaseSync(":memory:");
db.exec("PRAGMA foreign_keys = ON");
migrate(db);
ensureDefaults(db);

const fails = async (fn, code) => { try { await fn(); } catch (e) { assert.equal(e.code, code, `expected ${code}, got ${e.code}: ${e.message}`); return; } assert.fail("expected " + code); };
const ok = (name) => console.log("  ✓", name);

assert.equal(auth.getStatus(db).needsSetup, true); ok("fresh database needs setup");
await fails(() => auth.completeSetup(db, { businessName: "X", adminName: "A", pin: "12" }), "VALIDATION"); ok("rejects short PIN");

const snap = auth.completeSetup(db, { businessName: "Okara Mart", preset: "pharmacy", adminName: "Umar", pin: "1234", taxPercent: 17 });
assert.equal(snap.user.role, "admin");
assert.equal(snap.business.flags.expiry, true);
assert.equal(snap.business.flags.tables, false);
assert.ok(snap.permissions.includes("staff.manage"));
assert.equal(db.prepare("SELECT rate_bp FROM tax_rates WHERE is_default = 1").get().rate_bp, 1700);
assert.equal(auth.getStatus(db).needsSetup, false); ok("setup creates business, preset flags, tax rate, admin + session");
await fails(() => auth.completeSetup(db, { businessName: "Y", adminName: "B", pin: "1111" }), "ALREADY_SETUP"); ok("setup cannot run twice");

const adminId = snap.user.id;
const actor = snap.user;
const { id: cashierId } = staff.create(db, actor, { name: "Ali Raza", role: "cashier", pin: "4321" });
const { id: mgrId } = staff.create(db, actor, { name: "Sara", role: "manager", pin: "2468" });
assert.equal(staff.list(db).length, 3); ok("staff can be created");

auth.logout(db); assert.equal(session.get(), null);
const s2 = auth.login(db, { userId: cashierId, pin: "4321" });
assert.equal(s2.user.role, "cashier");
assert.ok(s2.permissions.includes("sales.create"));
assert.ok(!s2.permissions.includes("reports.view"));
assert.ok(!s2.permissions.includes("staff.manage")); ok("cashier login gets cashier permissions only");
auth.logout(db);
const s3 = auth.login(db, { userId: mgrId, pin: "2468" });
assert.ok(s3.permissions.includes("reports.view") && !s3.permissions.includes("settings.manage")); ok("manager permissions");
auth.logout(db);

await fails(() => auth.login(db, { userId: cashierId, pin: "0000" }), "INVALID_PIN");
for (let i = 0; i < 3; i++) await fails(() => auth.login(db, { userId: cashierId, pin: "0000" }), "INVALID_PIN");
await fails(() => auth.login(db, { userId: cashierId, pin: "0000" }), "LOCKED");
await fails(() => auth.login(db, { userId: cashierId, pin: "4321" }), "LOCKED"); ok("5 wrong PINs lock the account, even the right PIN is refused");
db.prepare("UPDATE users SET locked_until = ? WHERE id = ?").run(Date.now() - 1, cashierId);
assert.equal(auth.login(db, { userId: cashierId, pin: "4321" }).user.name, "Ali Raza"); ok("lock expires and counter resets");
assert.equal(db.prepare("SELECT failed_attempts FROM users WHERE id = ?").get(cashierId).failed_attempts, 0);
assert.ok(!JSON.stringify(auth.listLoginUsers(db)).includes("pin")); ok("login user list never exposes PIN data");
const row = db.prepare("SELECT pin_hash, pin_salt FROM users WHERE id = ?").get(cashierId);
assert.ok(row.pin_hash.length === 64 && !row.pin_hash.includes("4321")); ok("PIN stored as salted scrypt hash");

auth.logout(db); auth.login(db, { userId: adminId, pin: "1234" });
await fails(() => staff.update(db, actor, { id: adminId, active: false }), "FORBIDDEN"); ok("cannot deactivate yourself");
const { id: admin2 } = staff.create(db, actor, { name: "Second Admin", role: "admin", pin: "9999" });
staff.update(db, actor, { id: admin2, role: "manager" }); ok("can demote an admin when another admin remains");
staff.update(db, actor, { id: admin2, role: "admin" });
auth.logout(db); auth.login(db, { userId: admin2, pin: "9999" });
staff.update(db, session.get().user, { id: adminId, active: false });
auth.logout(db);
await fails(() => auth.login(db, { userId: adminId, pin: "1234" }), "INVALID_PIN"); ok("deactivated users cannot log in");
await fails(() => staff.update(db, { id: "someone-else" }, { id: admin2, active: false }), "LAST_ADMIN"); ok("last active admin is protected");

staff.resetPin(db, actor, { id: cashierId, pin: "1357" });
assert.equal(auth.login(db, { userId: cashierId, pin: "1357" }).user.id, cashierId);
auth.changeOwnPin(db, { oldPin: "1357", newPin: "2222" });
auth.logout(db);
assert.equal(auth.login(db, { userId: cashierId, pin: "2222" }).user.id, cashierId); ok("reset PIN and change own PIN");
assert.ok(db.prepare("SELECT COUNT(*) c FROM audit_log").get().c > 10); ok("actions written to audit_log");
console.log("\nAll auth checks passed.");
