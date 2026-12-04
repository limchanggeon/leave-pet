const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('pet', {
  onDir: (cb) => ipcRenderer.on('pet:dir', (_e, dir) => cb(dir)),
  onLanded: (cb) => ipcRenderer.on('pet:landed', () => cb()),
  onWalk: (cb) => ipcRenderer.on('pet:walk', (_e, walking) => cb(walking)),
  drag: (dx, dy) => ipcRenderer.send('pet:drag', dx, dy),
  drop: (vx = 0, vy = 0) => ipcRenderer.send('pet:drop', vx, vy),
  nap: (on) => ipcRenderer.send('pet:nap', on),
  openDashboard: () => ipcRenderer.send('pet:dashboard'),
  hover: (on) => ipcRenderer.send('pet:hover', on),
  arch: process.arch,
  getUpdate: (url) => ipcRenderer.send('update:get', url),
  onUpdateProgress: (cb) => ipcRenderer.on('update:progress', (_e, p) => cb(p)),
})
