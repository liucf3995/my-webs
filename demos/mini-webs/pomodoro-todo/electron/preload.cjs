const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("desktopAPI", {
  updateTray(payload) {
    ipcRenderer.send("timer:tick", payload);
  },
  setMiniMode(enabled) {
    return ipcRenderer.invoke("window:setMiniMode", enabled);
  },
  onToggleTimer(callback) {
    const listener = () => callback();
    ipcRenderer.on("timer:toggle", listener);
    return () => ipcRenderer.removeListener("timer:toggle", listener);
  },
});
