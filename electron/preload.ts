import { contextBridge, ipcRenderer } from 'electron';
import type { SoundPack } from './soundPack';
import type { ControllerAction, ControllerInfo, ServiceCommand } from '../shared/controller';
import type { ThemeInfo } from '../shared/themes';
import type { SteamUser } from '../shared/profiles';

function listen<T>(channel: string, fn: (payload: T) => void) {
  const handler = (_e: unknown, payload: T) => fn(payload);
  ipcRenderer.on(channel, handler);
  return () => void ipcRenderer.removeListener(channel, handler);
}

// The only surface the UI gets to the system. Grows phase by phase.
const api = {
  quit: () => ipcRenderer.invoke('app:quit'),
  toggleFullscreen: () => ipcRenderer.invoke('app:toggleFullscreen'),
  returnToGame: () => ipcRenderer.invoke('app:returnToGame'),
  syncSettings: (s: { psButtonInGame: 'guide' | 'steam' }) => ipcRenderer.send('settings:sync', s),
  controllers: {
    list: () => ipcRenderer.invoke('controllers:list') as Promise<ControllerInfo[]>,
    status: () => ipcRenderer.invoke('controllers:status') as Promise<{ running: boolean; sdlVersion: string | null; error: string | null }>,
    command: (cmd: ServiceCommand) => ipcRenderer.send('controllers:command', cmd),
    onAction: (fn: (a: ControllerAction) => void) => listen('controllers:action', fn),
    onList: (fn: (l: ControllerInfo[]) => void) => listen('controllers:list', fn),
  },
  loadSoundPack: () => ipcRenderer.invoke('sounds:loadPack') as Promise<SoundPack | null>,
  steamUsers: () => ipcRenderer.invoke('steam:users') as Promise<SteamUser[]>,
  listThemes: () => ipcRenderer.invoke('themes:list') as Promise<{ roots: string[]; themes: ThemeInfo[] }>,
  info: () => ipcRenderer.invoke('app:info') as Promise<{ version: string; platform: string; electron: string }>,
};

contextBridge.exposeInMainWorld('blades', api);
export type BladesApi = typeof api;
