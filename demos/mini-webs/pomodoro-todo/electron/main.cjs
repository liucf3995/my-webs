const path = require("node:path");
const { app, BrowserWindow, Menu, Tray, globalShortcut, ipcMain, nativeImage } = require("electron");

const isDev = Boolean(process.env.VITE_DEV_SERVER_URL);
let mainWindow = null;
let tray = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1040,
    height: 720,
    minWidth: 340,
    minHeight: 460,
    title: "番茄钟",
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (isDev) {
    void mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    void mainWindow.loadFile(path.join(__dirname, "../dist/index.html"));
  }

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

function createTray() {
  const iconPath = path.join(
    __dirname,
    isDev ? "../public/pwa-192x192.png" : "../dist/pwa-192x192.png",
  );
  const icon = nativeImage.createFromPath(iconPath).resize({ width: 16, height: 16 });
  tray = new Tray(icon);
  tray.setToolTip("番茄钟");
  if (process.platform === "darwin") {
    tray.setTitle(" 番茄钟");
  }

  const menu = Menu.buildFromTemplate([
    {
      label: "显示窗口",
      click: () => {
        mainWindow?.show();
        mainWindow?.focus();
      },
    },
    {
      label: "开始 / 暂停 (⌘⇧Space)",
      click: () => mainWindow?.webContents.send("timer:toggle"),
    },
    { type: "separator" },
    { label: "退出", click: () => app.quit() },
  ]);
  tray.setContextMenu(menu);
}

app.whenReady().then(() => {
  createWindow();
  createTray();

  // 全局快捷键：任意应用下开始/暂停
  globalShortcut.register("CommandOrControl+Shift+Space", () => {
    mainWindow?.webContents.send("timer:toggle");
  });

  // 渲染进程 -> 菜单栏 / 托盘实时倒计时
  ipcMain.on("timer:tick", (_event, payload) => {
    if (!tray) return;
    const text = payload.status === "running"
      ? ` ${payload.formatted}`
      : payload.status === "paused"
        ? ` ⏸ ${payload.formatted}`
        : " 番茄钟";
    tray.setToolTip(`番茄钟 · ${payload.formatted}`);
    if (process.platform === "darwin") {
      tray.setTitle(text);
    }
  });

  // 窗口置顶 + 迷你悬浮尺寸切换
  ipcMain.handle("window:setMiniMode", (_event, enabled) => {
    if (!mainWindow) return false;
    mainWindow.setAlwaysOnTop(Boolean(enabled), "floating");
    if (enabled) {
      mainWindow.setSize(360, 500, true);
    } else {
      mainWindow.setSize(1040, 720, true);
    }
    return Boolean(enabled);
  });

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("will-quit", () => {
  globalShortcut.unregisterAll();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
