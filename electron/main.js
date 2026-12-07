const { app, BrowserWindow, shell } = require("electron");
const path = require("node:path");
const { dataDir, openDb, closeDb } = require("./db/connection");
const { migrate } = require("./db/migrate");
const { backupNow, scheduleBackups } = require("./db/backup");
const { registerIpc } = require("./ipc");
const { ensureDefaults } = require("./db/seed");

const isDev = !!process.env.LUMIO_DEV;
let win;
let backupTimer;

function createWindow() {
  win = new BrowserWindow({
    width: 1366,
    height: 820,
    minWidth: 1024,
    minHeight: 640,
    backgroundColor: "#0B1220",
    icon: path.join(__dirname, "../build/icon.png"),
    title: "Lumio POS",
    show: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });
  win.once("ready-to-show", () => win.show());
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: "deny" }; });

  if (isDev) win.loadURL("http://localhost:5173");
  else win.loadFile(path.join(__dirname, "../dist/index.html"));
}

// One instance only: two instances writing one DB is how data gets corrupted.
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on("second-instance", () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });

  app.whenReady().then(() => {
    const dir = dataDir(app);
    const db = openDb(dir);
    // snapshot before upgrading an existing database
    migrate(db, undefined, () => backupNow(db, dir, "pre-migration"));
    ensureDefaults(db);
    registerIpc({ dir });
    backupTimer = scheduleBackups(db, dir, 6);
    createWindow();
  });

  app.on("before-quit", () => { clearInterval(backupTimer); closeDb(); });
  app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
}
