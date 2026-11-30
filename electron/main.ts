import { app, BrowserWindow, ipcMain, shell } from 'electron';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSoundPack } from './soundPack';
import { startControllers, type ControllerHost } from './controllers';
import type { ServiceCommand } from '../shared/controller';
import { listThemes } from './themes';
import { handleFileScheme, registerFileScheme } from './files';
import { readSteamUsers } from './steam';

registerFileScheme(); // must happen before the app is ready

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const devUrl = process.env.VITE_DEV_SERVER_URL;
const windowed = process.argv.includes('--windowed');

let win: BrowserWindow | null = null;
let controllers: ControllerHost | null = null;
/** Settings the main process needs; pushed from the UI. */
const uiSettings = { psButtonInGame: 'guide' as 'guide' | 'steam' };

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
ipcMain.handle('themes:list', () => listThemes());
ipcMain.handle('steam:users', () => readSteamUsers());
ipcMain.handle('app:info', () => ({
  version: app.getVersion(),
  platform: process.platform,
  electron: process.versions.electron,
}));

ipcMain.handle('controllers:list', () => controllers?.list() ?? []);
ipcMain.handle('controllers:status', () => controllers?.status() ?? { running: false, sdlVersion: null, error: 'not started' });
ipcMain.on('controllers:command', (_e, cmd: ServiceCommand) => controllers?.command(cmd));
ipcMain.on('settings:sync', (_e, s: Partial<typeof uiSettings>) => Object.assign(uiSettings, s));
// After a guide opened over a game is closed, step back so the game returns to the front.
ipcMain.handle('app:returnToGame', () => win?.minimize());

app.whenReady().then(() => {
  handleFileScheme();
  createWindow();
  controllers = startControllers(__dirname, {
    window: () => win,
    psButtonInGame: () => uiSettings.psButtonInGame,
  });
});
app.on('before-quit', () => controllers?.command({ type: 'led', r: 0, g: 40, b: 255 }));
app.on('window-all-closed', () => app.quit());
