const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('api', {
  win: a => ipcRenderer.send('win', a),
  onCmd: f => ipcRenderer.on('cmd', (_, c, url) => f(c, url))
});
