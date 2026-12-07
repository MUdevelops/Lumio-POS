import React from "react";
import { useCan } from "../../features/auth/store/authStore.js";
import { Icon } from "../../assets/icons";

/** <Guard perm="reports.view"><Page/></Guard> - blocks the page for users without the permission. */
export default function Guard({ perm, children }) {
  const allowed = useCan(perm);
  if (allowed) return children;
  return (
    <div className="placeholder">
      <Icon name="user" size={40} />
      <h2>No access</h2>
      <p>Your role does not include this section. Ask an admin if you need it.</p>
    </div>
  );
}
