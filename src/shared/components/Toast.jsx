import React, { useEffect } from "react";

export default function Toast({ message, error = false, onDone }) {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(onDone, 3000);
    return () => clearTimeout(t);
  }, [message, onDone]);
  return message ? <div className={`toast ${error ? "error" : ""}`} role="status">{message}</div> : null;
}
