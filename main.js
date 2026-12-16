const { app, BrowserWindow, ipcMain, session, dialog, shell } = require('electron');
const path = require('path');
const { autoUpdater } = require('electron-updater');
let win;
// прежняя папка данных, чтобы закладки и настройки не пропали после переименования
app.setPath('userData', path.join(app.getPath('appData'), 'MyBrowser'));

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

const keys = { t: 'new', w: 'close', l: 'address', r: 'reload', b: 'side', f: 'find', d: 'star', h: 'history', j: 'downloads', '=': 'zoomIn', '+': 'zoomIn', '-': 'zoomOut', '0': 'zoomReset' };
app.on('web-contents-created', (_, wc) => {
  wc.on('will-attach-webview', (_e, prefs) => { delete prefs.preload; prefs.nodeIntegration = false; prefs.contextIsolation = true; });
  wc.setWindowOpenHandler(({ url }) => {   // новые окна открываем вкладками
    if (/^https?:/.test(url)) win.webContents.send('cmd', wc.session === session.fromPartition('incognito') ? 'openPrivate' : 'open', url);
    return { action: 'deny' };
  });
  wc.on('before-input-event', (e, i) => {
    const k = i.code === 'KeyT' && i.shift ? '' : (i.code.startsWith('Key') ? i.code.slice(3) : i.key).toLowerCase();
    const c = i.shift && i.code === 'KeyN' ? 'private' : k ? keys[k] : 'reopen';
    if (i.type === 'keyDown' && (i.control || i.meta) && c) { e.preventDefault(); win.webContents.send('cmd', c); }
  });
});

ipcMain.on('win', (_, a) => {
  if (a === 'min') win.minimize();
  else if (a === 'max') win.isMaximized() ? win.unmaximize() : win.maximize();
  else win.close();
});

ipcMain.on('shot', (_, data) => {
  const head = 'data:image/png;base64,';
  if (typeof data !== 'string' || !data.startsWith(head)) return;
  const file = path.join(app.getPath('downloads'), `WAVE-${Date.now()}.png`);
  require('fs').writeFile(file, data.slice(head.length), 'base64', err => { if (!err) shell.showItemInFolder(file); });
});
const files = new Map();
ipcMain.on('dl', (_, id, a) => {
  const f = files.get(id); if (!f) return;
  if (a === 'cancel') f.item.cancel();
  else if (f.item.getState() === 'completed') a === 'open' ? shell.openPath(f.item.getSavePath()) : shell.showItemInFolder(f.item.getSavePath());
});
function watchDownloads() {
  let n = 0;
  for (const s of [session.defaultSession, session.fromPartition('incognito')]) s.on('will-download', (_e, item) => {
    const id = ++n; files.set(id, { item });
    const send = state => !win.isDestroyed() && win.webContents.send('download', { id, name: item.getFilename(), got: item.getReceivedBytes(), total: item.getTotalBytes(), state });
    item.on('updated', () => send('progressing'));
    item.once('done', (_x, s) => send(s));
    send('progressing');
  });
}

app.whenReady().then(() => {
  watchDownloads();
  session.fromPartition('incognito').setPermissionRequestHandler((_w, p, cb) => cb(p === 'fullscreen'));
  ipcMain.on('wipe', () => { const s = session.fromPartition('incognito'); s.clearStorageData(); s.clearCache(); });
  session.defaultSession.setPermissionRequestHandler((_w, p, cb) => cb(p === 'fullscreen'));
  createWindow();
  autoUpdater.on('update-downloaded', async () => {
    const r = await dialog.showMessageBox(win, { message: 'Обновление скачано', buttons: ['Перезапустить', 'Позже'] });
    if (r.response === 0) autoUpdater.quitAndInstall();
  });
  if (app.isPackaged) autoUpdater.checkForUpdates().catch(() => {});
});
app.on('window-all-closed', () => app.quit());
