import { contextBridge, ipcRenderer } from 'electron';
import type { SoundPack } from './soundPack';

// The only surface the UI gets to the system. Grows phase by phase.
const api = {
  quit: () => ipcRenderer.invoke('app:quit'),
  toggleFullscreen: () => ipcRenderer.invoke('app:toggleFullscreen'),
  loadSoundPack: () => ipcRenderer.invoke('sounds:loadPack') as Promise<SoundPack | null>,
  info: () => ipcRenderer.invoke('app:info') as Promise<{ version: string; platform: string; electron: string }>,
};

contextBridge.exposeInMainWorld('blades', api);
export type BladesApi = typeof api;
