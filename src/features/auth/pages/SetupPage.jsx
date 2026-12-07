import React, { useState } from "react";
import { useAuth } from "../store/authStore.js";
import LumioMark from "../../../assets/logo/LumioMark.jsx";
import { Icon } from "../../../assets/icons";
import "../auth.css";

const PRESETS = [
  { key: "retail", label: "Retail store", desc: "Shops, groceries, general stores", icon: "cart" },
  { key: "restaurant", label: "Restaurant / cafe", desc: "Tables, kitchen tickets, quick service", icon: "register" },
  { key: "pharmacy", label: "Pharmacy", desc: "Expiry dates, batches, prescriptions", icon: "inventory" },
  { key: "salon", label: "Salon / services", desc: "Services, appointments, loyalty", icon: "customers" },
];

const CURRENCIES = [
  { code: "PKR", symbol: "Rs", decimals: 0 },
  { code: "USD", symbol: "$", decimals: 2 },
  { code: "EUR", symbol: "€", decimals: 2 },
  { code: "GBP", symbol: "£", decimals: 2 },
  { code: "AED", symbol: "AED", decimals: 2 },
  { code: "SAR", symbol: "SAR", decimals: 2 },
  { code: "INR", symbol: "₹", decimals: 2 },
];

const digits = (v) => v.replace(/\D/g, "").slice(0, 6);

export default function SetupPage() {
  const setup = useAuth((s) => s.setup);
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState({
    businessName: "", phone: "", preset: "retail", currencyCode: "PKR", taxPercent: "0",
    adminName: "", pin: "", pin2: "",
  });
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const cur = CURRENCIES.find((c) => c.code === f.currencyCode) ?? CURRENCIES[0];

  const next = () => {
    setError("");
    if (step === 0 && !f.businessName.trim()) return setError("Enter your business name");
    if (step === 1 && (Number(f.taxPercent) < 0 || Number(f.taxPercent) > 100)) return setError("Tax must be between 0 and 100");
    setStep(step + 1);
  };

  const finish = async (e) => {
    e.preventDefault();
    setError("");
    if (!f.adminName.trim()) return setError("Enter the admin name");
    if (!/^\d{4,6}$/.test(f.pin)) return setError("PIN must be 4 to 6 digits");
    if (f.pin !== f.pin2) return setError("PINs do not match");
    setBusy(true);
    try {
      await setup({ ...f, currencySymbol: cur.symbol, currencyDecimals: cur.decimals });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="auth-screen">
      <div className="auth-card setup-card">
        <LumioMark size={84} className="auth-mark" />
        <h1 className="auth-title">Set up <span>Lumio POS</span></h1>
        <ol className="steps">
          {["Business", "Currency & tax", "Admin"].map((s, i) => (
            <li key={s} className={i === step ? "on" : i < step ? "done" : ""}><b>{i + 1}</b>{s}</li>
          ))}
        </ol>

        {step === 0 && (
          <div className="stack">
            <label className="field"><span>Business name</span>
              <input className="input" autoFocus value={f.businessName} onChange={set("businessName")} placeholder="e.g. Okara Mart" onKeyDown={(e) => e.key === "Enter" && next()} />
            </label>
            <label className="field"><span>Phone (optional, printed on receipts)</span>
              <input className="input" value={f.phone} onChange={set("phone")} placeholder="03xx xxxxxxx" />
            </label>
            <div className="field"><span>Business type</span>
              <div className="preset-grid">
                {PRESETS.map((p) => (
                  <button type="button" key={p.key} className={`preset ${f.preset === p.key ? "on" : ""}`} onClick={() => setF((s) => ({ ...s, preset: p.key }))}>
                    <Icon name={p.icon} size={26} className="lumio-icon--brand" />
                    <strong>{p.label}</strong><small>{p.desc}</small>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="stack">
            <label className="field"><span>Currency</span>
              <select className="input" value={f.currencyCode} onChange={set("currencyCode")}>
                {CURRENCIES.map((c) => <option key={c.code} value={c.code}>{c.code} ({c.symbol})</option>)}
              </select>
            </label>
            <label className="field"><span>Default sales tax %</span>
              <input className="input" inputMode="decimal" value={f.taxPercent} onChange={set("taxPercent")} onKeyDown={(e) => e.key === "Enter" && next()} />
              <small>Use 0 if you do not charge tax. You can add more tax rates later in Settings.</small>
            </label>
          </div>
        )}

        {step === 2 && (
          <form className="stack" onSubmit={finish}>
            <label className="field"><span>Your name (admin)</span>
              <input className="input" autoFocus value={f.adminName} onChange={set("adminName")} />
            </label>
            <div className="two">
              <label className="field"><span>PIN (4-6 digits)</span>
                <input className="input pin-input" type="password" inputMode="numeric" autoComplete="off" value={f.pin} onChange={(e) => setF((s) => ({ ...s, pin: digits(e.target.value) }))} />
              </label>
              <label className="field"><span>Confirm PIN</span>
                <input className="input pin-input" type="password" inputMode="numeric" autoComplete="off" value={f.pin2} onChange={(e) => setF((s) => ({ ...s, pin2: digits(e.target.value) }))} />
              </label>
            </div>
            <small className="muted-text">The admin can add managers and cashiers later from Staff.</small>
            <button type="submit" className="btn btn-primary btn-block" disabled={busy}>{busy ? "Creating..." : "Create workspace"}</button>
          </form>
        )}

        {error && <p className="form-error" role="alert">{error}</p>}

        {step < 2 && (
          <div className="actions">
            {step > 0 ? <button className="btn btn-ghost" onClick={() => { setStep(step - 1); setError(""); }}>Back</button> : <span />}
            <button className="btn btn-primary" onClick={next}>Continue</button>
          </div>
        )}
        {step === 2 && <button className="link-back" onClick={() => { setStep(1); setError(""); }}>← Back</button>}
      </div>
    </div>
  );
}
