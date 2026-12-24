const { app, BrowserWindow, ipcMain, screen, Tray, Menu } = require("electron");
const { autoUpdater } = require("electron-updater");
const fs = require("fs");
const path = require("path");
let win, tray, quitting = false, editing = false;
app.setAppUserModelId("com.prettydesk.app");

// Only one copy runs at a time. Opening it again shows the widgets.
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on("second-instance", () => win && win.show());
  app.on("before-quit", () => (quitting = true));
  app.whenReady().then(start);
}

function start() {
  win = new BrowserWindow({
    ...screen.getPrimaryDisplay().workArea,
    transparent: true, frame: false, resizable: false, hasShadow: false,
    skipTaskbar: true,
    icon: path.join(__dirname, "web/icons/icon-512.png"),
    // Safe here because the app only loads its own local file
    webPreferences: { nodeIntegration: true, contextIsolation: false }
  });
  win.loadFile("web/index.html");
  ipcMain.on("through", (_, on) => win.setIgnoreMouseEvents(on, { forward: true }));
  // Closing only hides the widgets. Quit from the tray icon.
  win.on("close", e => { if (!quitting) { e.preventDefault(); win.hide(); } });
  win.on("minimize", () => { if (!editing) win.restore(); });
  const full = () => screen.getPrimaryDisplay().workArea;
  let small = false;
  ipcMain.on("mode", (_, on) => {
    editing = on;
    win.setSkipTaskbar(!on); // taskbar button only while the window is open
    if (on) win.setIgnoreMouseEvents(false);
    else { small = false; win.setBounds(full()); }
  });
  ipcMain.on("win", (_, action) => {
    if (action === "min") win.minimize();
    else if (action === "x") win.close();
    else {
      small = !small;
      const a = full(), w = Math.round(a.width * 0.85), h = Math.round(a.height * 0.9);
      win.setBounds(small ? { x: a.x + Math.round((a.width - w) / 2), y: a.y + Math.round((a.height - h) / 2), width: w, height: h } : a);
    }
  });

  // Automatic updates from GitHub Releases
  if (app.isPackaged) {
    let ready = false;
    const install = () => { if (ready && !editing) { quitting = true; autoUpdater.quitAndInstall(true, true); } };
    const check = () => autoUpdater.checkForUpdates().catch(() => {});
    autoUpdater.on("error", () => {});
    autoUpdater.on("update-downloaded", () => { ready = true; });
    check();
    setInterval(check, 60 * 60 * 1000);
    setInterval(install, 60 * 1000);
  }
  screen.on("display-metrics-changed", () => win.setBounds(screen.getPrimaryDisplay().workArea));

  // Start with Windows, switched on the first time only so the choice is remembered
  const flag = path.join(app.getPath("userData"), "first-run-done");
  if (app.isPackaged && !fs.existsSync(flag)) {
    app.setLoginItemSettings({ openAtLogin: true });
    fs.writeFileSync(flag, "1");
  }

  tray = new Tray(path.join(__dirname, "web/icons/favicon-32.png"));
  tray.setToolTip("Pretty Desk");
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: "Show widgets", click: () => win.show() },
    { label: "Hide widgets", click: () => win.hide() },
    { label: "Start with Windows", type: "checkbox", checked: app.getLoginItemSettings().openAtLogin,
      click: item => app.setLoginItemSettings({ openAtLogin: item.checked }) },
    { type: "separator" },
    { label: "Quit", click: () => app.quit() }
  ]));
  tray.on("click", () => win.show());
}
