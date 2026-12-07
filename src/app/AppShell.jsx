import React, { useCallback, useEffect } from "react";
import { NavLink, Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "../features/auth/store/authStore.js";
import { Icon } from "../assets/icons";
import LumioMark from "../assets/logo/LumioMark.jsx";
import Guard from "../shared/components/Guard.jsx";
import { useIdleLock } from "../shared/hooks/useIdleLock.js";
import { useOnline } from "../shared/hooks/useOnline.js";
import DashboardPage from "../features/dashboard/DashboardPage.jsx";
import StaffPage from "../features/staff/pages/StaffPage.jsx";
import { NAV } from "./nav.js";
import "./shell.css";

function Placeholder({ title, step }) {
  return (
    <div className="placeholder">
      <Icon name="settings" size={40} className="lumio-icon--brand" />
      <h2>{title}</h2>
      <p>This module is built in the "{step}" step.</p>
    </div>
  );
}

export default function AppShell() {
  const { user, permissions, business, logout } = useAuth();
  const online = useOnline();
  const lock = useCallback(() => logout(), [logout]);
  useIdleLock(lock, 10);

  useEffect(() => {
    const onKey = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "l") { e.preventDefault(); logout(); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [logout]);

  const items = NAV.filter((n) => !n.perm || permissions.includes(n.perm));

  return (
    <div className="shell">
      <aside className="side">
        <div className="brand"><LumioMark size={34} /> <span style={{ color: "#fff" }}>Lumio</span> <span>POS</span></div>
        {items.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            <Icon name={n.icon} size={20} /> {n.label}
          </NavLink>
        ))}
        <div className="side-foot">Ctrl+L locks the screen</div>
      </aside>

      <header className="top">
        <div className="biz">{business?.name}</div>
        <div className="right">
          <span className={`net ${online ? "online" : ""}`}>
            <Icon name={online ? "sync" : "offline"} size={16} />
            {online ? "Online" : "Offline: saving locally"}
          </span>
          <div className="user-chip">
            <span className="avatar lg">{user.name.slice(0, 1).toUpperCase()}</span>
            <div><strong>{user.name}</strong><small>{user.role}</small></div>
          </div>
          <button className="btn btn-sm" onClick={logout}>Lock</button>
        </div>
      </header>

      <main className="main">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/staff" element={<Guard perm="staff.manage"><StaffPage /></Guard>} />
          {NAV.filter((n) => n.step).map((n) => (
            <Route key={n.to} path={n.to} element={<Guard perm={n.perm}><Placeholder title={n.label} step={n.step} /></Guard>} />
          ))}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
