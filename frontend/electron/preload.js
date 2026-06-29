const { contextBridge, ipcRenderer } = require('electron');
const Store = require('electron-store');

const store = new Store({
  name: 'docfusion-config',
  cwd: require('path').join(require('os').homedir(), '.docfusion')
});

contextBridge.exposeInMainWorld('electronAPI', {
  // Dialog
  openFileDialog: (options) => ipcRenderer.invoke('dialog:openFile', options),
  saveFileDialog: (options) => ipcRenderer.invoke('dialog:saveFile', options),

  // App
  getPath: (name) => ipcRenderer.invoke('app:getPath', name),
  getVersion: () => ipcRenderer.invoke('app:getVersion'),
  isDarkMode: () => ipcRenderer.invoke('app:isDarkMode'),

  // Store
  storeGet: (key) => ipcRenderer.invoke('store:get', key),
  storeSet: (key, value) => ipcRenderer.invoke('store:set', key, value),
  storeDelete: (key) => ipcRenderer.invoke('store:delete', key),

  // IPC Listeners
  onMenuAction: (callback) => {
    ipcRenderer.on('menu:open-file', () => callback('open-file'));
    ipcRenderer.on('menu:toggle-sidebar', () => callback('toggle-sidebar'));
    ipcRenderer.on('menu:find', () => callback('find'));
    ipcRenderer.on('menu:zoom-in', () => callback('zoom-in'));
    ipcRenderer.on('menu:zoom-out', () => callback('zoom-out'));
    ipcRenderer.on('menu:zoom-reset', () => callback('zoom-reset'));
    ipcRenderer.on('menu:toggle-dark-mode', () => callback('toggle-dark-mode'));
    ipcRenderer.on('menu:next-tab', () => callback('next-tab'));
    ipcRenderer.on('menu:prev-tab', () => callback('prev-tab'));
    ipcRenderer.on('menu:about', () => callback('about'));
    ipcRenderer.on('menu:shortcuts', () => callback('shortcuts'));
    ipcRenderer.on('navigate', (event, route) => callback('navigate', route));
  },

  // Send
  send: (channel, data) => ipcRenderer.send(channel, data),
  on: (channel, callback) => ipcRenderer.on(channel, (event, ...args) => callback(...args)),
  removeAllListeners: (channel) => ipcRenderer.removeAllListeners(channel)
});
