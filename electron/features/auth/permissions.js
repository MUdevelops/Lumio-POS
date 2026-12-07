const PERMISSIONS = [
  "sales.create", "sales.discount", "sales.price_override", "sales.void", "sales.return",
  "products.view", "products.manage", "inventory.adjust",
  "customers.view", "customers.manage", "customers.credit",
  "suppliers.manage", "purchases.manage",
  "register.open_close", "register.expenses", "register.view_all",
  "reports.view", "reports.export",
  "staff.manage", "settings.manage", "backup.manage",
];

const ROLES = ["admin", "manager", "cashier"];

const ROLE_PERMISSIONS = {
  admin: PERMISSIONS,
  manager: PERMISSIONS.filter((p) => !["staff.manage", "settings.manage"].includes(p)),
  cashier: ["sales.create", "products.view", "customers.view", "customers.manage", "register.open_close"],
};

/** Role defaults, adjusted by per-user overrides (user_permission_overrides). */
function permissionsForUser(db, user) {
  const set = new Set(db.prepare("SELECT permission FROM role_permissions WHERE role = ?").all(user.role).map((r) => r.permission));
  for (const o of db.prepare("SELECT permission, allowed FROM user_permission_overrides WHERE user_id = ?").all(user.id)) {
    o.allowed ? set.add(o.permission) : set.delete(o.permission);
  }
  return [...set].sort();
}

module.exports = { PERMISSIONS, ROLES, ROLE_PERMISSIONS, permissionsForUser };
