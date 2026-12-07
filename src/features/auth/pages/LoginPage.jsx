import React, { useCallback, useEffect, useState } from "react";
import { invoke } from "../../../core/ipc.js";
import { useAuth } from "../store/authStore.js";
import PinPad from "../components/PinPad.jsx";
import LumioMark from "../../../assets/logo/LumioMark.jsx";
import { Icon } from "../../../assets/icons";
import "../auth.css";

const ROLE_LABEL = { admin: "Admin", manager: "Manager", cashier: "Cashier" };

export default function LoginPage() {
  const login = useAuth((s) => s.login);
  const [users, setUsers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [shake, setShake] = useState(0);

  const load = useCallback(() => invoke("auth:users").then(setUsers).catch((e) => setError(e.message)), []);
  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape" && selected) back(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  const back = () => { setSelected(null); setPin(""); setError(""); load(); };

  const submit = async () => {
    if (busy || pin.length < 4) return;
    setBusy(true);
    setError("");
    try {
      await login(selected.id, pin);
    } catch (e) {
      setError(e.message);
      setPin("");
      setShake((n) => n + 1);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-screen">
      <div className="auth-card login-card">
        <LumioMark size={96} className="auth-mark" />
        <h1 className="auth-title">Lumio <span>POS</span></h1>

        {!selected ? (
          <>
            <p className="auth-sub">Who is working?</p>
            <div className="user-grid">
              {users.map((u) => (
                <button key={u.id} className="user-tile" onClick={() => { setSelected(u); setError(""); }}>
                  <span className="avatar">{u.name.slice(0, 1).toUpperCase()}</span>
                  <strong>{u.name}</strong>
                  <small>{ROLE_LABEL[u.role] ?? u.role}</small>
                  {u.lockedUntil && <em className="lock"><Icon name="notifications" size={12} /> Locked</em>}
                </button>
              ))}
            </div>
            {error && <p className="form-error">{error}</p>}
          </>
        ) : (
          <>
            <button className="link-back" onClick={back}>← Switch user</button>
            <div className="selected-user">
              <span className="avatar lg">{selected.name.slice(0, 1).toUpperCase()}</span>
              <div><strong>{selected.name}</strong><small>{ROLE_LABEL[selected.role]}</small></div>
            </div>
            <div key={shake} className={shake ? "shake" : ""}>
              <PinPad value={pin} onChange={setPin} onSubmit={submit} disabled={busy} />
            </div>
            <p className={`form-error ${error ? "" : "hidden"}`} role="alert">{error || "\u00A0"}</p>
          </>
        )}
      </div>
      <p className="auth-foot"><Icon name="offline" size={14} /> Works offline · all data stays on this PC</p>
    </div>
  );
}
