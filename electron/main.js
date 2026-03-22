const { app, BrowserWindow, ipcMain, screen } = require("electron");
const path = require("node:path");
const Store = require("electron-store").default;
const { autoUpdater } = require("electron-updater");

const store = new Store({
  defaults: {
    outputDisplayId: null
  }
});

let operatorWindow;
let outputWindow;

function kirimStatusUpdate(payload) {
  if (operatorWindow && !operatorWindow.isDestroyed()) {
    operatorWindow.webContents.send("updater:event", payload);
  }
}

function getFrontendURL(hashRoute = "/") {
  if (app.isPackaged) {
    return null;
  }

  const frontendURL = process.env.FRONTEND_URL || "http://localhost:5173";
  return `${frontendURL}/#${hashRoute}`;
}

function getFrontendFile() {
  return path.join(process.resourcesPath, "frontend", "dist", "index.html");
}

function createOperatorWindow() {
  operatorWindow = new BrowserWindow({
    width: 1400,
    height: 860,
    backgroundColor: "#0b1320",
    webPreferences: {
      preload: path.join(__dirname, "preload.js")
    }
  });

  const devURL = getFrontendURL("/");
  if (devURL) {
    operatorWindow.loadURL(devURL);
  } else {
    operatorWindow.loadFile(getFrontendFile(), { hash: "/" });
  }
}

function createOutputWindow() {
  const displays = screen.getAllDisplays();
  const selected = displays.find((d) => d.id === store.get("outputDisplayId")) || displays[0];

  outputWindow = new BrowserWindow({
    x: selected.bounds.x,
    y: selected.bounds.y,
    width: selected.bounds.width,
    height: selected.bounds.height,
    frame: false,
    fullscreen: true,
    backgroundColor: "#000000",
    webPreferences: {
      preload: path.join(__dirname, "preload.js")
    }
  });

  const devURL = getFrontendURL("/remote");
  if (devURL) {
    outputWindow.loadURL(devURL);
  } else {
    outputWindow.loadFile(getFrontendFile(), { hash: "/remote" });
  }
}

function initIpc() {
  ipcMain.handle("display:list", () => {
    return screen.getAllDisplays().map((d) => ({
      id: d.id,
      label: `Display ${d.id} (${d.size.width}x${d.size.height})`,
      bounds: d.bounds
    }));
  });

  ipcMain.handle("display:select", (_, displayId) => {
    store.set("outputDisplayId", displayId);

    if (outputWindow) {
      outputWindow.close();
    }
    createOutputWindow();

    return { ok: true };
  });

  ipcMain.handle("output:toggleFullscreen", () => {
    if (!outputWindow) return { ok: false };
    outputWindow.setFullScreen(!outputWindow.isFullScreen());
    return { ok: true, fullscreen: outputWindow.isFullScreen() };
  });

  ipcMain.handle("updater:check", async () => {
    if (!app.isPackaged) {
      return { ok: false, message: "Auto-update hanya aktif pada aplikasi hasil build" };
    }

    try {
      await autoUpdater.checkForUpdates();
      return { ok: true };
    } catch (error) {
      return { ok: false, message: error.message };
    }
  });

  ipcMain.handle("updater:install", () => {
    autoUpdater.quitAndInstall();
    return { ok: true };
  });
}

function initAutoUpdater() {
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;

  autoUpdater.on("checking-for-update", () => {
    kirimStatusUpdate({ type: "checking", message: "Mengecek pembaruan..." });
  });

  autoUpdater.on("update-available", (info) => {
    kirimStatusUpdate({ type: "available", message: `Update tersedia: ${info.version}` });
  });

  autoUpdater.on("update-not-available", () => {
    kirimStatusUpdate({ type: "none", message: "Versi aplikasi sudah terbaru" });
  });

  autoUpdater.on("download-progress", (progressObj) => {
    kirimStatusUpdate({
      type: "downloading",
      message: `Mengunduh update ${Math.round(progressObj.percent)}%`
    });
  });

  autoUpdater.on("update-downloaded", () => {
    kirimStatusUpdate({
      type: "downloaded",
      message: "Update selesai diunduh. Klik install untuk menerapkan."
    });
  });

  autoUpdater.on("error", (error) => {
    kirimStatusUpdate({ type: "error", message: `Auto-update error: ${error.message}` });
  });
}

app.whenReady().then(() => {
  initIpc();
  createOperatorWindow();
  createOutputWindow();

  if (app.isPackaged) {
    initAutoUpdater();
    autoUpdater.checkForUpdatesAndNotify().catch((error) => {
      kirimStatusUpdate({ type: "error", message: `Gagal cek update: ${error.message}` });
    });
  }

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createOperatorWindow();
      createOutputWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
