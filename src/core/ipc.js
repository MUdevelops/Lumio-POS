// Renderer-side gateway to the Electron main process (SQLite).
// The browser build swaps this module for a Dexie adapter exposing the same invoke().
export class IpcError extends Error {
  constructor(code, message, data) {
    super(message);
    this.code = code;
    this.data = data;
  }
}

export async function invoke(channel, payload) {
  if (!window.lumio) throw new IpcError("NO_ELECTRON", "Lumio POS must run inside the desktop app (npm run dev).");
  const res = await window.lumio.invoke(channel, payload);
  if (!res.ok) throw new IpcError(res.error.code, res.error.message, res.error.data);
  return res.data;
}
