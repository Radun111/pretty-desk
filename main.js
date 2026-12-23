const { app, BrowserWindow, ipcMain, screen } = require("electron");
app.whenReady().then(() => {
  const win = new BrowserWindow({
    ...screen.getPrimaryDisplay().workArea,
    transparent: true, frame: false, resizable: false, hasShadow: false,
    // Safe here because the app only loads its own local file
    webPreferences: { nodeIntegration: true, contextIsolation: false }
  });
  win.loadFile("web/index.html");
  ipcMain.on("through", (_, on) => win.setIgnoreMouseEvents(on, { forward: true }));
});
app.on("window-all-closed", () => app.quit());
