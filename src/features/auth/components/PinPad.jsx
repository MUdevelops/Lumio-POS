import React, { useEffect, useRef } from "react";

/** On-screen + keyboard PIN entry. Digits, Backspace, Enter. */
export default function PinPad({ value, onChange, onSubmit, disabled = false, maxLength = 6, minLength = 4 }) {
  const ref = useRef({});
  ref.current = { value, onChange, onSubmit, disabled, maxLength, minLength };

  useEffect(() => {
    const onKey = (e) => {
      const { value, onChange, onSubmit, disabled, maxLength, minLength } = ref.current;
      if (disabled) return;
      if (/^\d$/.test(e.key)) {
        e.preventDefault();
        if (value.length < maxLength) onChange(value + e.key);
      } else if (e.key === "Backspace") {
        e.preventDefault();
        onChange(value.slice(0, -1));
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (value.length >= minLength) onSubmit?.();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const press = (d) => !disabled && value.length < maxLength && onChange(value + d);

  return (
    <div className="pinpad">
      <div className="pin-dots" aria-label={`${value.length} digits entered`}>
        {Array.from({ length: maxLength }, (_, i) => (
          <span key={i} className={i < value.length ? "on" : ""} />
        ))}
      </div>
      <div className="pin-grid">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
          <button key={d} type="button" className="pin-key" disabled={disabled} onClick={() => press(d)}>{d}</button>
        ))}
        <button type="button" className="pin-key muted" disabled={disabled} onClick={() => onChange("")}>C</button>
        <button type="button" className="pin-key" disabled={disabled} onClick={() => press("0")}>0</button>
        <button type="button" className="pin-key muted" disabled={disabled} onClick={() => onChange(value.slice(0, -1))} aria-label="Backspace">⌫</button>
      </div>
      <button type="button" className="btn btn-primary btn-block" disabled={disabled || value.length < minLength} onClick={() => onSubmit?.()}>
        Unlock
      </button>
    </div>
  );
}
