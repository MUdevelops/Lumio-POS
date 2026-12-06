const { contextBridge, ipcRenderer } = require("electron");

// The renderer never touches Node or SQLite; it only calls whitelisted channels.
const ALLOWED = /^(app|backup|auth|products|sales|receipts|customers|inventory|suppliers|register|reports|staff|settings):/;

contextBridge.exposeInMainWorld("lumio", {
  invoke: (channel, payload) => {
    if (!ALLOWED.test(channel)) throw new Error(`Blocked IPC channel: ${channel}`);
    return ipcRenderer.invoke(channel, payload);
  },
  platform: process.platform,
});
