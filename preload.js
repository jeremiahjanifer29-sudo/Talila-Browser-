const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('browser', {
  action: (action, data = {}) => ipcRenderer.send('browser-action', action, data),
  onState: callback => ipcRenderer.on('tab-state', (_, state) => callback(state)),
  onOpen: callback => ipcRenderer.on('open-tab', (_, url) => callback(url)),
  onShortcut: callback => ipcRenderer.on('shortcut', (_, key) => callback(key))
});
