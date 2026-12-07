const { AppError } = require("../../core/errors");
const { tx } = require("../../core/tx");
const { uuidv7 } = require("../../core/id");
const { hashPin, verifyPin, PIN_RE } = require("./pin");
const { ROLES, permissionsForUser } = require("./permissions");
const { PRESETS, applyPreset } = require("../../db/presets");
const session = require("./session");

const MAX_ATTEMPTS = 5;
const now = () => Date.now();
const str = (v) => (typeof v === "string" ? v.trim() : "");

function audit(db, userId, action, entity, entityId, details) {
  db.prepare("INSERT INTO audit_log (user_id, action, entity, entity_id, details, created_at) VALUES (?,?,?,?,?,?)")
    .run(userId ?? null, action, entity ?? null, entityId ?? null, details ? JSON.stringify(details) : null, now());
}

function assertPin(pin) {
  if (!PIN_RE.test(String(pin ?? ""))) throw new AppError("VALIDATION", "PIN must be 4 to 6 digits");
}

function getBusiness(db) {
  const b = db.prepare("SELECT * FROM business WHERE id = 1").get();
  if (!b) return null;
  const flags = Object.fromEntries(db.prepare("SELECT key, enabled FROM feature_flags").all().map((r) => [r.key, !!r.enabled]));
  return {
    name: b.name, preset: b.preset, currencyCode: b.currency_code, currencySymbol: b.currency_symbol,
    currencyDecimals: b.currency_decimals, pricesIncludeTax: !!b.prices_include_tax, flags,
  };
}

function snapshot(db, s) {
  return { user: s.user, permissions: s.permissions, business: getBusiness(db) };
}

function startSession(db, row) {
  const s = {
    user: { id: row.id, name: row.name, username: row.username, role: row.role },
    permissions: permissionsForUser(db, row),
    startedAt: now(),
  };
  session.set(s);
  return snapshot(db, s);
}

function getStatus(db) {
  const biz = db.prepare("SELECT id FROM business WHERE id = 1").get();
  const admin = db.prepare("SELECT id FROM users WHERE role = 'admin' AND active = 1 AND deleted_at IS NULL").get();
  return { needsSetup: !biz || !admin };
}

function uniqueUsername(db, name) {
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, "") || "user";
  let candidate = base, n = 1;
  while (db.prepare("SELECT 1 FROM users WHERE username = ?").get(candidate)) candidate = base + ++n;
  return candidate;
}

function insertUser(db, { name, role, pin }) {
  const id = uuidv7(), t = now(), { hash, salt } = hashPin(String(pin));
  db.prepare("INSERT INTO users (id, name, username, role, pin_hash, pin_salt, active, created_at, updated_at) VALUES (?,?,?,?,?,?,1,?,?)")
    .run(id, name, uniqueUsername(db, name), role, hash, salt, t, t);
  return id;
}

function completeSetup(db, input = {}) {
  if (!getStatus(db).needsSetup) throw new AppError("ALREADY_SETUP", "Setup is already complete");
  const businessName = str(input.businessName), adminName = str(input.adminName);
  if (!businessName) throw new AppError("VALIDATION", "Business name is required");
  if (!adminName) throw new AppError("VALIDATION", "Admin name is required");
  assertPin(input.pin);
  const preset = PRESETS[input.preset] ? input.preset : "retail";
  const code = str(input.currencyCode).toUpperCase() || "PKR";
  const symbol = str(input.currencySymbol) || "Rs";
  const decimals = Math.min(3, Math.max(0, parseInt(input.currencyDecimals, 10) || 0));
  const taxPercent = Number(input.taxPercent) || 0;
  if (taxPercent < 0 || taxPercent > 100) throw new AppError("VALIDATION", "Tax must be between 0 and 100");

  const adminId = tx(db, () => {
    db.prepare(`INSERT OR REPLACE INTO business (id, name, preset, phone, address, currency_code, currency_symbol, currency_decimals, prices_include_tax, updated_at)
                VALUES (1,?,?,?,?,?,?,?,0,?)`).run(businessName, preset, str(input.phone) || null, str(input.address) || null, code, symbol, decimals, now());
    applyPreset(db, preset);
    db.exec("DELETE FROM tax_rates");
    db.prepare("INSERT INTO tax_rates (id, name, rate_bp, is_default, active) VALUES (?,?,?,1,1)")
      .run(uuidv7(), taxPercent > 0 ? `Sales tax ${taxPercent}%` : "No tax", Math.round(taxPercent * 100));
    if (!db.prepare("SELECT 1 FROM receipt_templates LIMIT 1").get()) {
      db.prepare("INSERT INTO receipt_templates (id, name, paper, header, footer, is_default) VALUES (?,?,?,?,?,1)")
        .run(uuidv7(), "Default 80mm", "80mm", businessName, "Thank you for shopping with us!");
    }
    const id = insertUser(db, { name: adminName, role: "admin", pin: input.pin });
    audit(db, id, "setup.complete", "business", "1", { preset });
    return id;
  });
  const row = db.prepare("SELECT * FROM users WHERE id = ?").get(adminId);
  audit(db, row.id, "auth.login", "user", row.id);
  return startSession(db, row);
}

function listLoginUsers(db) {
  return db.prepare("SELECT id, name, role, locked_until FROM users WHERE active = 1 AND deleted_at IS NULL ORDER BY name").all()
    .map((u) => ({ id: u.id, name: u.name, role: u.role, lockedUntil: u.locked_until && u.locked_until > now() ? u.locked_until : null }));
}

function login(db, { userId, pin } = {}) {
  const bad = () => new AppError("INVALID_PIN", "Wrong PIN");
  const u = db.prepare("SELECT * FROM users WHERE id = ? AND active = 1 AND deleted_at IS NULL").get(userId ?? "");
  if (!u) throw bad();
  if (u.locked_until && u.locked_until > now()) {
    const secs = Math.ceil((u.locked_until - now()) / 1000);
    throw new AppError("LOCKED", `Too many attempts. Try again in ${secs}s`, { retryAfter: secs });
  }
  if (!PIN_RE.test(String(pin ?? "")) || !verifyPin(String(pin), u.pin_hash, u.pin_salt)) {
    const attempts = u.failed_attempts + 1;
    let lockedUntil = null;
    if (attempts >= MAX_ATTEMPTS) lockedUntil = now() + Math.min(15 * 60_000, 30_000 * 2 ** (attempts - MAX_ATTEMPTS));
    db.prepare("UPDATE users SET failed_attempts = ?, locked_until = ? WHERE id = ?").run(attempts, lockedUntil, u.id);
    audit(db, u.id, "auth.login_failed", "user", u.id, { attempts });
    if (lockedUntil) {
      const secs = Math.ceil((lockedUntil - now()) / 1000);
      throw new AppError("LOCKED", `Too many attempts. Try again in ${secs}s`, { retryAfter: secs });
    }
    const left = MAX_ATTEMPTS - attempts;
    throw new AppError("INVALID_PIN", `Wrong PIN. ${left} attempt${left === 1 ? "" : "s"} left`);
  }
  db.prepare("UPDATE users SET failed_attempts = 0, locked_until = NULL, last_login_at = ? WHERE id = ?").run(now(), u.id);
  audit(db, u.id, "auth.login", "user", u.id);
  return startSession(db, u);
}

function me(db) {
  const s = session.get();
  return s ? snapshot(db, s) : null;
}

function logout(db) {
  const s = session.get();
  if (s) audit(db, s.user.id, "auth.logout", "user", s.user.id);
  session.clear();
  return true;
}

function changeOwnPin(db, { oldPin, newPin } = {}) {
  const s = session.get();
  if (!s) throw new AppError("UNAUTHENTICATED", "Please log in");
  assertPin(newPin);
  const u = db.prepare("SELECT * FROM users WHERE id = ?").get(s.user.id);
  if (!verifyPin(String(oldPin ?? ""), u.pin_hash, u.pin_salt)) throw new AppError("INVALID_PIN", "Current PIN is wrong");
  const { hash, salt } = hashPin(String(newPin));
  db.prepare("UPDATE users SET pin_hash = ?, pin_salt = ?, updated_at = ? WHERE id = ?").run(hash, salt, now(), u.id);
  audit(db, u.id, "auth.pin_changed", "user", u.id);
  return true;
}

module.exports = { getStatus, completeSetup, listLoginUsers, login, me, logout, changeOwnPin, insertUser, audit, assertPin, ROLES };
