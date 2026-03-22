const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("desktopApi", {
  listDisplay: () => ipcRenderer.invoke("display:list"),
  selectDisplay: (id) => ipcRenderer.invoke("display:select", id),
  toggleOutputFullscreen: () => ipcRenderer.invoke("output:toggleFullscreen"),
  checkUpdate: () => ipcRenderer.invoke("updater:check"),
  installUpdate: () => ipcRenderer.invoke("updater:install"),
  onUpdaterEvent: (listener) => {
    const handler = (_event, payload) => listener(payload);
    ipcRenderer.on("updater:event", handler);
    return () => {
      ipcRenderer.removeListener("updater:event", handler);
    };
  }
});
