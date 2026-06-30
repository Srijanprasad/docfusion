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
  savePdfDialog: (options) => ipcRenderer.invoke('dialog:savePdf', options),
  selectImageDialog: (options) => ipcRenderer.invoke('dialog:selectImage', options),
  selectFolderDialog: (options) => ipcRenderer.invoke('dialog:selectFolder', options),
  confirmDialog: (options) => ipcRenderer.invoke('dialog:confirm', options),
  messageDialog: (options) => ipcRenderer.invoke('dialog:message', options),

  // File
  getFileStats: (filePath) => ipcRenderer.invoke('file:getStats', filePath),
  fileExists: (filePath) => ipcRenderer.invoke('file:exists', filePath),
  getPathInfo: (filePath) => ipcRenderer.invoke('file:getPathInfo', filePath),

  // Print
  openPrintDialog: (data) => ipcRenderer.invoke('print:openPrintDialog', data),

  // Clipboard
  clipboardReadText: () => ipcRenderer.invoke('clipboard:readText'),
  clipboardWriteText: (text) => ipcRenderer.invoke('clipboard:writeText', text),

  // Shell
  openExternal: (url) => ipcRenderer.invoke('shell:openExternal', url),

  // Screen
  getScreenSize: () => ipcRenderer.invoke('screen:getSize'),
  getCursorPosition: () => ipcRenderer.invoke('screen:getCursorPosition'),

  // Power
  getSystemIdleState: (threshold) => ipcRenderer.invoke('power:getSystemIdleState', threshold),
  getSystemIdleTime: () => ipcRenderer.invoke('power:getSystemIdleTime'),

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
    ipcRenderer.on('menu:print', () => callback('print'));
    ipcRenderer.on('menu:presentation-mode', () => callback('presentation-mode'));
    ipcRenderer.on('menu:reading-mode', (event, mode) => callback('reading-mode', mode));
    ipcRenderer.on('menu:page-manager', () => callback('page-manager'));
    ipcRenderer.on('menu:document-info', () => callback('document-info'));
    ipcRenderer.on('menu:sign-document', () => callback('sign-document'));
    ipcRenderer.on('navigate', (event, route) => callback('navigate', route));
  },

  // Send
  send: (channel, data) => ipcRenderer.send(channel, data),
  on: (channel, callback) => ipcRenderer.on(channel, (event, ...args) => callback(...args)),
  removeAllListeners: (channel) => ipcRenderer.removeAllListeners(channel)
});
