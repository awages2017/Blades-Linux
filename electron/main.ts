import { app, BrowserWindow, ipcMain, shell } from 'electron';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSoundPack } from './soundPack';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const devUrl = process.env.VITE_DEV_SERVER_URL;
const windowed = process.argv.includes('--windowed');

let win: BrowserWindow | null = null;

function createWindow() {
  win = new BrowserWindow({
    width: 1920,
    height: 1080,
    fullscreen: !windowed,
    backgroundColor: '#0b0f14',
    autoHideMenuBar: true,
    title: 'Blades',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      autoplayPolicy: 'no-user-gesture-required',
    },
  });

  if (devUrl) win.loadURL(devUrl);
  else win.loadFile(path.join(__dirname, '../dist/index.html'));

  // Never let the launcher window navigate away; open external links in the browser.
  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  win.on('closed', () => (win = null));
}

ipcMain.handle('app:quit', () => app.quit());
ipcMain.handle('app:toggleFullscreen', () => win?.setFullScreen(!win.isFullScreen()));
ipcMain.handle('sounds:loadPack', () => loadSoundPack());
ipcMain.handle('app:info', () => ({
  version: app.getVersion(),
  platform: process.platform,
  electron: process.versions.electron,
}));

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
