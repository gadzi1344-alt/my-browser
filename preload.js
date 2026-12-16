const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('api', {
  dl: (id, a) => ipcRenderer.send('dl', id, a),
  onDownload: f => ipcRenderer.on('download', (_, d) => f(d)),
  win: a => ipcRenderer.send('win', a),
  onCmd: f => ipcRenderer.on('cmd', (_, c, url) => f(c, url))
});
