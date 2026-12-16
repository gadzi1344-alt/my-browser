const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('api', {
  dl: (id, a) => ipcRenderer.send('dl', id, a),
  onDownload: f => ipcRenderer.on('download', (_, d) => f(d)),
  shot: data => ipcRenderer.send('shot', data),
  wipe: () => ipcRenderer.send('wipe'),
  win: a => ipcRenderer.send('win', a),
  onCmd: f => ipcRenderer.on('cmd', (_, c, url) => f(c, url))
});
