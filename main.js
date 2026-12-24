const { app, BrowserWindow, ipcMain, screen, Tray, Menu } = require("electron");
const fs = require("fs");
const path = require("path");
let win, tray, quitting = false;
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
    skipTaskbar: true, minimizable: false,
    icon: path.join(__dirname, "web/icons/icon-512.png"),
    // Safe here because the app only loads its own local file
    webPreferences: { nodeIntegration: true, contextIsolation: false }
  });
  win.loadFile("web/index.html");
  ipcMain.on("through", (_, on) => win.setIgnoreMouseEvents(on, { forward: true }));
  // Closing only hides the widgets. Quit from the tray icon.
  win.on("close", e => { if (!quitting) { e.preventDefault(); win.hide(); } });
  win.on("minimize", () => win.restore());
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
