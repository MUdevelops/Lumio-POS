// Renderer-side gateway to the Electron main process (SQLite).
// The browser build swaps this module for a Dexie adapter exposing the same invoke().
export const invoke = (channel, payload) => {
  if (!window.lumio) throw new Error("Not running inside Electron");
  return window.lumio.invoke(channel, payload);
};
