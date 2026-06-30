const { app, BrowserWindow, Menu, shell, ipcMain, dialog, nativeTheme, globalShortcut, clipboard, screen, powerMonitor } = require('electron');
const path = require('path');
const fs = require('fs');
const { autoUpdater } = require('electron-updater');
const log = require('electron-log');
const Store = require('electron-store');

const store = new Store({
  name: 'docfusion-config',
  cwd: path.join(app.getPath('home'), '.docfusion')
});

// Configure logging
log.transports.file.level = 'info';
log.transports.file.maxSize = 5 * 1024 * 1024;
log.transports.file.file = path.join(app.getPath('home'), '.docfusion', 'logs', 'electron.log');

let mainWindow = null;

// Environment
const isDev = process.env.NODE_ENV === 'development' || process.argv.includes('--dev');
const isMac = process.platform === 'darwin';
const isWindows = process.platform === 'win32';
const isLinux = process.platform === 'linux';

function createWindow() {
  mainWindow = new BrowserWindow({
    width: store.get('windowWidth', 1440),
    height: store.get('windowHeight', 900),
    minWidth: 1024,
    minHeight: 700,
    x: store.get('windowX'),
    y: store.get('windowY'),
    maximized: store.get('windowMaximized', false),
    title: 'DocFusion Enterprise',
    icon: path.join(__dirname, '../build/icon.png'),
    show: false,
    backgroundColor: '#f8f9fa',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: true,
      contextIsolation: false,
      enableRemoteModule: true,
      webSecurity: !isDev,
      allowRunningInsecureContent: isDev,
      sandbox: false,
      webviewTag: true
    },
    frame: isWindows ? false : true,
    titleBarStyle: isMac ? 'hiddenInset' : 'default',
    vibrancy: isMac ? 'fullscreen-ui' : undefined,
    visualEffectState: 'active'
  });

  // Load the app
  if (isDev) {
    mainWindow.loadURL('http://localhost:4200');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/frontend/browser/index.html'));
  }

  // Show window when ready
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    if (store.get('windowMaximized', false)) {
      mainWindow.maximize();
    }
  });

  // Save window state
  mainWindow.on('close', () => {
    const bounds = mainWindow.getBounds();
    store.set('windowWidth', bounds.width);
    store.set('windowHeight', bounds.height);
    store.set('windowX', bounds.x);
    store.set('windowY', bounds.y);
    store.set('windowMaximized', mainWindow.isMaximized());
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Open external links in browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  // Build application menu
  buildMenu();
}

function buildMenu() {
  const template = [
    ...(isMac ? [{
      label: app.name,
      submenu: [
        { role: 'about' },
        { type: 'separator' },
        { role: 'services' },
        { type: 'separator' },
        { role: 'hide' },
        { role: 'hideOthers' },
        { role: 'unhide' },
        { type: 'separator' },
        { role: 'quit' }
      ]
    }] : []),
    {
      label: 'File',
      submenu: [
        {
          label: 'Open Document...',
          accelerator: 'CmdOrCtrl+O',
          click: () => mainWindow?.webContents.send('menu:open-file')
        },
        { type: 'separator' },
        {
          label: 'Import Bookmarks...',
          click: () => mainWindow?.webContents.send('menu:import-bookmarks')
        },
        {
          label: 'Export Bookmarks...',
          click: () => mainWindow?.webContents.send('menu:export-bookmarks')
        },
        { type: 'separator' },
        {
          label: 'Print...',
          accelerator: 'CmdOrCtrl+P',
          click: () => mainWindow?.webContents.send('menu:print')
        },
        { type: 'separator' },
        isMac ? { role: 'close' } : { role: 'quit' }
      ]
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectAll' },
        { type: 'separator' },
        {
          label: 'Find in Document...',
          accelerator: 'CmdOrCtrl+F',
          click: () => mainWindow?.webContents.send('menu:find')
        }
      ]
    },
    {
      label: 'View',
      submenu: [
        {
          label: 'Toggle Sidebar',
          accelerator: 'CmdOrCtrl+B',
          click: () => mainWindow?.webContents.send('menu:toggle-sidebar')
        },
        {
          label: 'Presentation Mode',
          accelerator: 'F5',
          click: () => mainWindow?.webContents.send('menu:presentation-mode')
        },
        {
          label: 'Reading Mode',
          submenu: [
            {
              label: 'Normal',
              type: 'radio',
              checked: true,
              click: () => mainWindow?.webContents.send('menu:reading-mode', 'normal')
            },
            {
              label: 'Dark',
              type: 'radio',
              click: () => mainWindow?.webContents.send('menu:reading-mode', 'dark')
            },
            {
              label: 'Sepia',
              type: 'radio',
              click: () => mainWindow?.webContents.send('menu:reading-mode', 'sepia')
            },
            {
              label: 'High Contrast',
              type: 'radio',
              click: () => mainWindow?.webContents.send('menu:reading-mode', 'high-contrast')
            },
            {
              label: 'Night',
              type: 'radio',
              click: () => mainWindow?.webContents.send('menu:reading-mode', 'night')
            }
          ]
        },
        {
          label: 'Toggle Fullscreen',
          accelerator: 'F11',
          click: () => mainWindow?.setFullScreen(!mainWindow?.isFullScreen())
        },
        { type: 'separator' },
        {
          label: 'Zoom In',
          accelerator: 'CmdOrCtrl+=',
          click: () => mainWindow?.webContents.send('menu:zoom-in')
        },
        {
          label: 'Zoom Out',
          accelerator: 'CmdOrCtrl+-',
          click: () => mainWindow?.webContents.send('menu:zoom-out')
        },
        {
          label: 'Reset Zoom',
          accelerator: 'CmdOrCtrl+0',
          click: () => mainWindow?.webContents.send('menu:zoom-reset')
        },
        { type: 'separator' },
        {
          label: 'Toggle Dark Mode',
          accelerator: 'CmdOrCtrl+D',
          click: () => mainWindow?.webContents.send('menu:toggle-dark-mode')
        },
        { type: 'separator' },
        { role: 'toggleDevTools' },
        { role: 'togglefullscreen' }
      ]
    },
    {
      label: 'Navigate',
      submenu: [
        {
          label: 'Dashboard',
          accelerator: 'CmdOrCtrl+1',
          click: () => mainWindow?.webContents.send('navigate', '/dashboard')
        },
        {
          label: 'Documents',
          accelerator: 'CmdOrCtrl+2',
          click: () => mainWindow?.webContents.send('navigate', '/documents')
        },
        {
          label: 'Bookmarks',
          accelerator: 'CmdOrCtrl+3',
          click: () => mainWindow?.webContents.send('navigate', '/bookmarks')
        },
        {
          label: 'Converter',
          accelerator: 'CmdOrCtrl+4',
          click: () => mainWindow?.webContents.send('navigate', '/converter')
        },
        { type: 'separator' },
        {
          label: 'Next Document Tab',
          accelerator: 'CmdOrCtrl+Tab',
          click: () => mainWindow?.webContents.send('menu:next-tab')
        },
        {
          label: 'Previous Document Tab',
          accelerator: 'CmdOrCtrl+Shift+Tab',
          click: () => mainWindow?.webContents.send('menu:prev-tab')
        }
      ]
    },
    {
      label: 'Tools',
      submenu: [
        {
          label: 'Page Manager',
          accelerator: 'CmdOrCtrl+Shift+P',
          click: () => mainWindow?.webContents.send('menu:page-manager')
        },
        {
          label: 'Document Info',
          accelerator: 'CmdOrCtrl+D',
          click: () => mainWindow?.webContents.send('menu:document-info')
        },
        {
          label: 'Sign Document',
          click: () => mainWindow?.webContents.send('menu:sign-document')
        }
      ]
    },
    {
      label: 'Help',
      submenu: [
        {
          label: 'About DocFusion Enterprise',
          click: () => mainWindow?.webContents.send('menu:about')
        },
        { type: 'separator' },
        {
          label: 'Documentation',
          click: () => shell.openExternal('https://docfusion.com/docs')
        },
        {
          label: 'Keyboard Shortcuts',
          accelerator: 'CmdOrCtrl+/',
          click: () => mainWindow?.webContents.send('menu:shortcuts')
        },
        { type: 'separator' },
        {
          label: 'Check for Updates...',
          click: () => checkForUpdates()
        }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

// IPC Handlers
ipcMain.handle('dialog:openFile', async (event, options) => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile', 'multiSelections'],
    filters: [
      { name: 'All Documents', extensions: ['pdf', 'docx', 'xlsx', 'pptx', 'txt', 'rtf', 'html', 'md', 'epub', 'cbz', 'cbr', 'jpg', 'jpeg', 'png', 'webp', 'tiff', 'bmp', 'gif'] },
      { name: 'PDF Files', extensions: ['pdf'] },
      { name: 'Office Documents', extensions: ['docx', 'xlsx', 'pptx'] },
      { name: 'Images', extensions: ['jpg', 'jpeg', 'png', 'webp', 'tiff', 'bmp', 'gif'] },
      { name: 'All Files', extensions: ['*'] }
    ],
    ...options
  });
  return result;
});

ipcMain.handle('dialog:saveFile', async (event, options) => {
  const result = await dialog.showSaveDialog(mainWindow, options);
  return result;
});

ipcMain.handle('dialog:savePdf', async (event, options) => {
  const result = await dialog.showSaveDialog(mainWindow, {
    filters: [{ name: 'PDF Files', extensions: ['pdf'] }],
    ...options
  });
  return result;
});

ipcMain.handle('dialog:selectImage', async (event, options) => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile'],
    filters: [
      { name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'tiff'] }
    ],
    ...options
  });
  return result;
});

ipcMain.handle('dialog:selectFolder', async (event, options) => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory'],
    ...options
  });
  return result;
});

ipcMain.handle('dialog:confirm', async (event, options) => {
  const result = await dialog.showMessageBox(mainWindow, {
    type: 'question',
    buttons: ['Cancel', 'OK'],
    defaultId: 1,
    cancelId: 0,
    ...options
  });
  return result.response === 1;
});

ipcMain.handle('dialog:message', async (event, options) => {
  const result = await dialog.showMessageBox(mainWindow, options);
  return result;
});

ipcMain.handle('file:getStats', async (event, filePath) => {
  try {
    const stats = fs.statSync(filePath);
    return {
      size: stats.size,
      modified: stats.mtime.toISOString(),
      created: stats.birthtime.toISOString(),
      isFile: stats.isFile(),
      isDirectory: stats.isDirectory()
    };
  } catch (err) {
    return null;
  }
});

ipcMain.handle('file:exists', async (event, filePath) => {
  return fs.existsSync(filePath);
});

ipcMain.handle('file:getPathInfo', async (event, filePath) => {
  return {
    directory: path.dirname(filePath),
    filename: path.basename(filePath),
    extension: path.extname(filePath),
    name: path.basename(filePath, path.extname(filePath))
  };
});

ipcMain.handle('print:openPrintDialog', async (event, { pdfBlob, options }) => {
  if (!mainWindow) return null;
  const dataUrl = `data:application/pdf;base64,${pdfBlob}`;
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    show: false,
    webPreferences: { sandbox: true }
  });
  await win.loadURL(dataUrl);
  win.webContents.on('did-finish-load', async () => {
    const result = await win.webContents.print({ ...options });
    win.close();
    return result;
  });
});

ipcMain.handle('clipboard:readText', () => {
  return clipboard.readText();
});

ipcMain.handle('clipboard:writeText', (event, text) => {
  clipboard.writeText(text);
});

ipcMain.handle('shell:openExternal', (event, url) => {
  shell.openExternal(url);
});

ipcMain.handle('screen:getSize', () => {
  const primaryDisplay = screen.getPrimaryDisplay();
  const { width, height } = primaryDisplay.size;
  return { width, height };
});

ipcMain.handle('screen:getCursorPosition', () => {
  const pos = screen.getCursorScreenPoint();
  return { x: pos.x, y: pos.y };
});

ipcMain.handle('power:getSystemIdleState', async (event, threshold) => {
  return powerMonitor.getSystemIdleState(threshold);
});

ipcMain.handle('power:getSystemIdleTime', () => {
  return powerMonitor.getSystemIdleTime();
});

ipcMain.handle('app:getPath', (event, name) => {
  return app.getPath(name);
});

ipcMain.handle('app:getVersion', () => {
  return app.getVersion();
});

ipcMain.handle('store:get', (event, key) => {
  return store.get(key);
});

ipcMain.handle('store:set', (event, key, value) => {
  store.set(key, value);
});

ipcMain.handle('store:delete', (event, key) => {
  store.delete(key);
});

ipcMain.handle('app:isDarkMode', () => {
  return nativeTheme.shouldUseDarkColors;
});

// Auto updater
function checkForUpdates() {
  if (!isDev) {
    autoUpdater.checkForUpdatesAndNotify();
  }
}

// App lifecycle
app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });

  // Auto-updater
  if (!isDev) {
    autoUpdater.logger = log;
    autoUpdater.checkForUpdatesAndNotify();
  }
});

app.on('window-all-closed', () => {
  if (!isMac) {
    app.quit();
  }
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});

// Prevent multiple instances
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });
}
