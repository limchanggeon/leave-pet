const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('pet', {
  onDir: (cb) => ipcRenderer.on('pet:dir', (_e, dir) => cb(dir)),
  onLanded: (cb) => ipcRenderer.on('pet:landed', () => cb()),
  onWalk: (cb) => ipcRenderer.on('pet:walk', (_e, walking) => cb(walking)),
  grab: (x, y) => ipcRenderer.send('pet:grab', x, y),
  release: () => ipcRenderer.send('pet:release'),
  drag: () => ipcRenderer.send('pet:drag'),
  drop: (vx = 0, vy = 0) => ipcRenderer.send('pet:drop', vx, vy),
  nap: (on) => ipcRenderer.send('pet:nap', on),
  nag: (on) => ipcRenderer.send('pet:nag', on),
  size: (f) => ipcRenderer.send('pet:size', f),
  autoStart: (on) => ipcRenderer.send('app:autostart', on),
  onWake: (cb) => ipcRenderer.on('pet:wake', () => cb()),
  onPunch: (cb) => ipcRenderer.on('pet:punch', () => cb()),
  onFocus: (cb) => ipcRenderer.on('pet:focus', () => cb()),
  openDashboard: () => ipcRenderer.send('pet:dashboard'),
  hover: (on) => ipcRenderer.send('pet:hover', on),
  arch: process.arch,
  getUpdate: (url) => ipcRenderer.send('update:get', url),
  onUpdateProgress: (cb) => ipcRenderer.on('update:progress', (_e, p) => cb(p)),
})
