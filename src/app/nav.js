// Sidebar items. `perm` hides items the signed-in role cannot use. `step` = build phase for placeholders.
export const NAV = [
  { to: "/", icon: "dashboard", label: "Dashboard", end: true },
  { to: "/sales", icon: "cart", label: "Sales", perm: "sales.create", step: "Sales screen" },
  { to: "/products", icon: "inventory", label: "Products", perm: "products.view", step: "Products" },
  { to: "/customers", icon: "customers", label: "Customers", perm: "customers.view", step: "Customers" },
  { to: "/suppliers", icon: "suppliers", label: "Suppliers", perm: "suppliers.manage", step: "Suppliers & purchases" },
  { to: "/register", icon: "register", label: "Cash register", perm: "register.open_close", step: "Cash register" },
  { to: "/reports", icon: "growth", label: "Reports", perm: "reports.view", step: "Reports" },
  { to: "/staff", icon: "staff", label: "Staff", perm: "staff.manage" },
  { to: "/settings", icon: "settings", label: "Settings", perm: "settings.manage", step: "Settings" },
];
