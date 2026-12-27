// The published game: the same files as the browser version, in a full-screen window of its own.
const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    const win = new BrowserWindow({ title: 'Slug City: Last Call', fullscreen: true, backgroundColor: '#0b0812', webPreferences: { contextIsolation: true, sandbox: true } });
    win.loadFile(path.join(__dirname, 'index.html'), { query: { desktop: '1' } }); // the query shows the Quit buttons
    win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    win.webContents.on('before-input-event', (e, key) => {
      if (key.type !== 'keyDown' || !(key.key === 'F11' || (key.alt && key.key === 'Enter'))) return;
      win.setFullScreen(!win.isFullScreen()); e.preventDefault();
    });
  });
  app.on('second-instance', () => { const [win] = BrowserWindow.getAllWindows(); if (win) win.focus(); });
  app.on('window-all-closed', () => app.quit());
}
