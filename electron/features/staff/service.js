const { AppError } = require("../../core/errors");
const { tx } = require("../../core/tx");
const { hashPin } = require("../auth/pin");
const { insertUser, audit, assertPin, ROLES } = require("../auth/service");

const now = () => Date.now();
const str = (v) => (typeof v === "string" ? v.trim() : "");

function list(db) {
  return db.prepare(`SELECT id, name, username, role, active, last_login_at AS lastLoginAt, created_at AS createdAt
                     FROM users WHERE deleted_at IS NULL ORDER BY active DESC, role, name`).all()
    .map((u) => ({ ...u, active: !!u.active }));
}

function create(db, actor, { name, role, pin } = {}) {
  name = str(name);
  if (!name) throw new AppError("VALIDATION", "Name is required");
  if (!ROLES.includes(role)) throw new AppError("VALIDATION", "Invalid role");
  assertPin(pin);
  const id = tx(db, () => {
    const newId = insertUser(db, { name, role, pin });
    audit(db, actor.id, "staff.create", "user", newId, { role });
    return newId;
  });
  return { id };
}

function otherActiveAdmins(db, id) {
  return db.prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'admin' AND active = 1 AND deleted_at IS NULL AND id <> ?").get(id).c;
}

function update(db, actor, { id, name, role, active } = {}) {
  const u = db.prepare("SELECT * FROM users WHERE id = ? AND deleted_at IS NULL").get(id ?? "");
  if (!u) throw new AppError("NOT_FOUND", "Staff member not found");
  name = name === undefined ? u.name : str(name);
  role = role === undefined ? u.role : role;
  active = active === undefined ? !!u.active : !!active;
  if (!name) throw new AppError("VALIDATION", "Name is required");
  if (!ROLES.includes(role)) throw new AppError("VALIDATION", "Invalid role");
  if (id === actor.id && (!active || role !== u.role)) throw new AppError("FORBIDDEN", "You cannot change your own role or deactivate yourself");
  if (u.role === "admin" && u.active && (role !== "admin" || !active) && otherActiveAdmins(db, id) === 0)
    throw new AppError("LAST_ADMIN", "At least one active admin is required");
  db.prepare("UPDATE users SET name = ?, role = ?, active = ?, updated_at = ? WHERE id = ?").run(name, role, active ? 1 : 0, now(), id);
  audit(db, actor.id, "staff.update", "user", id, { role, active });
  return true;
}

function resetPin(db, actor, { id, pin } = {}) {
  assertPin(pin);
  const u = db.prepare("SELECT id FROM users WHERE id = ? AND deleted_at IS NULL").get(id ?? "");
  if (!u) throw new AppError("NOT_FOUND", "Staff member not found");
  const { hash, salt } = hashPin(String(pin));
  db.prepare("UPDATE users SET pin_hash = ?, pin_salt = ?, failed_attempts = 0, locked_until = NULL, updated_at = ? WHERE id = ?").run(hash, salt, now(), id);
  audit(db, actor.id, "staff.reset_pin", "user", id);
  return true;
}

module.exports = { list, create, update, resetPin };
