const { app, BrowserWindow, ipcMain, session, dialog } = require('electron');
const path = require('path');
const { autoUpdater } = require('electron-updater');
let win;

function createWindow() {
  win = new BrowserWindow({
    width: 1200, height: 780, minWidth: 700, minHeight: 450,
    frame: false, show: false, backgroundColor: '#171a2b', // на Windows 11 углы скругляются сами
    webPreferences: { preload: path.join(__dirname, 'preload.js'), webviewTag: true }
  });
  win.loadFile('ui.html');
  win.once('ready-to-show', () => {       // плавное появление окна
    let o = 0; win.setOpacity(0); win.show();
    const t = setInterval(() => { o += 0.08; win.setOpacity(Math.min(o, 1)); if (o >= 1) clearInterval(t); }, 16);
  });
}

const keys = { t: 'new', w: 'close', l: 'address', r: 'reload' };
app.on('web-contents-created', (_, wc) => {
  wc.on('will-attach-webview', (_e, prefs) => { delete prefs.preload; prefs.nodeIntegration = false; prefs.contextIsolation = true; });
  wc.setWindowOpenHandler(({ url }) => {   // новые окна открываем вкладками
    if (/^https?:/.test(url)) win.webContents.send('cmd', 'open', url);
    return { action: 'deny' };
  });
  wc.on('before-input-event', (e, i) => {
    const c = keys[i.key.toLowerCase()];
    if (i.type === 'keyDown' && (i.control || i.meta) && c) { e.preventDefault(); win.webContents.send('cmd', c); }
  });
});

ipcMain.on('win', (_, a) => {
  if (a === 'min') win.minimize();
  else if (a === 'max') win.isMaximized() ? win.unmaximize() : win.maximize();
  else win.close();
});

app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((_w, p, cb) => cb(p === 'fullscreen'));
  createWindow();
  autoUpdater.on('update-downloaded', async () => {
    const r = await dialog.showMessageBox(win, { message: 'Обновление скачано', buttons: ['Перезапустить', 'Позже'] });
    if (r.response === 0) autoUpdater.quitAndInstall();
  });
  if (app.isPackaged) autoUpdater.checkForUpdates().catch(() => {});
});
app.on('window-all-closed', () => app.quit());
