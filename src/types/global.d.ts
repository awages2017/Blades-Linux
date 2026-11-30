import type { BladesApi } from '../../electron/preload';

declare global {
  interface Window {
    /** Present when running inside Electron; undefined in the browser dev build. */
    blades?: BladesApi;
  }
}
export {};
