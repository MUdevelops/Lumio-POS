import React, { useCallback, useEffect, useState } from "react";
import { invoke } from "../../../core/ipc.js";
import { useAuth } from "../../auth/store/authStore.js";
import Toast from "../../../shared/components/Toast.jsx";

const ROLES = [
  { value: "admin", label: "Admin" },
  { value: "manager", label: "Manager" },
  { value: "cashier", label: "Cashier" },
];
const fmt = (t) => (t ? new Date(t).toLocaleString() : "Never");

function Modal({ title, onClose, onSubmit, busy, children, submitLabel = "Save" }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="modal" onSubmit={(e) => { e.preventDefault(); onSubmit(); }}>
        <h2>{title}</h2>
        {children}
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "Saving..." : submitLabel}</button>
        </div>
      </form>
    </div>
  );
}

export default function StaffPage() {
  const me = useAuth((s) => s.user);
  const [rows, setRows] = useState([]);
  const [modal, setModal] = useState(null); // { type: 'create' | 'edit' | 'pin', row? }
  const [form, setForm] = useState({});
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState({ message: "", error: false });
  const say = (message, error = false) => setToast({ message, error });

  const load = useCallback(() => invoke("staff:list").then(setRows).catch((e) => say(e.message, true)), []);
  useEffect(() => { load(); }, [load]);

  const open = (type, row) => {
    setModal({ type, row });
    setForm(type === "create" ? { name: "", role: "cashier", pin: "" } : type === "edit" ? { name: row.name, role: row.role } : { pin: "" });
  };
  const close = () => setModal(null);

  const run = async (fn, okMsg) => {
    setBusy(true);
    try { await fn(); say(okMsg); close(); await load(); }
    catch (e) { say(e.message, true); }
    finally { setBusy(false); }
  };

  const submit = () => {
    if (modal.type === "create") return run(() => invoke("staff:create", form), "Staff member added");
    if (modal.type === "edit") return run(() => invoke("staff:update", { id: modal.row.id, name: form.name, role: form.role }), "Changes saved");
    return run(() => invoke("staff:resetPin", { id: modal.row.id, pin: form.pin }), "PIN updated");
  };

  const toggle = (row) => run(() => invoke("staff:update", { id: row.id, active: !row.active }), row.active ? "Deactivated" : "Reactivated");
  const pinField = (
    <label className="field"><span>PIN (4-6 digits)</span>
      <input className="input pin-input" type="password" inputMode="numeric" autoComplete="off" autoFocus value={form.pin ?? ""}
        onChange={(e) => setForm({ ...form, pin: e.target.value.replace(/\D/g, "").slice(0, 6) })} />
    </label>
  );

  return (
    <>
      <div className="page-head">
        <h1>Staff</h1>
        <button className="btn btn-primary" onClick={() => open("create")}>+ Add staff</button>
      </div>
      <div className="card">
        <table className="table">
          <thead><tr><th>Name</th><th>Role</th><th>Status</th><th>Last login</th><th /></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td><strong>{r.name}</strong>{r.id === me.id && <span className="badge gold" style={{ marginLeft: 8 }}>You</span>}<br /><small className="muted-text">@{r.username}</small></td>
                <td><span className="badge">{r.role}</span></td>
                <td><span className={`badge ${r.active ? "" : "off"}`}>{r.active ? "Active" : "Inactive"}</span></td>
                <td className="muted-text">{fmt(r.lastLoginAt)}</td>
                <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                  <button className="btn btn-sm btn-ghost" onClick={() => open("edit", r)}>Edit</button>{" "}
                  <button className="btn btn-sm btn-ghost" onClick={() => open("pin", r)}>Reset PIN</button>{" "}
                  {r.id !== me.id && <button className={`btn btn-sm ${r.active ? "btn-danger" : ""}`} onClick={() => toggle(r)}>{r.active ? "Deactivate" : "Reactivate"}</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal
          title={modal.type === "create" ? "Add staff member" : modal.type === "edit" ? `Edit ${modal.row.name}` : `Reset PIN for ${modal.row.name}`}
          onClose={close} onSubmit={submit} busy={busy}
        >
          {modal.type !== "pin" && (
            <>
              <label className="field"><span>Name</span>
                <input className="input" autoFocus value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </label>
              <label className="field"><span>Role</span>
                <select className="input" value={form.role} disabled={modal.row?.id === me.id} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                  {ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
              </label>
            </>
          )}
          {modal.type !== "edit" && pinField}
        </Modal>
      )}
      <Toast message={toast.message} error={toast.error} onDone={() => say("")} />
    </>
  );
}
