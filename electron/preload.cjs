const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('pet', {
  onDir: (cb) => ipcRenderer.on('pet:dir', (_e, dir) => cb(dir)),
  openDashboard: () => ipcRenderer.send('pet:dashboard'),
})
