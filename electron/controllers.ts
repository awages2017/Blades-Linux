import { app, utilityProcess, type BrowserWindow, type UtilityProcess } from 'electron';
import path from 'node:path';
import type { ControllerInfo, ServiceCommand, ServiceMessage } from '../shared/controller';
import { raiseWindow } from './raise';

export interface ControllerHost {
  command(cmd: ServiceCommand): void;
  list(): ControllerInfo[];
  status(): { running: boolean; sdlVersion: string | null; error: string | null };
}

interface Options {
  window: () => BrowserWindow | null;
  /** What the PS button does while Blades is in the background (a game has focus). */
  psButtonInGame: () => 'guide' | 'steam';
}

/** Starts the SDL controller service and relays its events to the UI. */
export function startControllers(dir: string, opts: Options): ControllerHost {
  let child: UtilityProcess | null = null;
  let controllers: ControllerInfo[] = [];
  let sdlVersion: string | null = null;
  let error: string | null = null;
  let restarts = 0;
  let quitting = false;
  app.on('before-quit', () => (quitting = true));

  const toUi = (channel: string, payload: unknown) => {
    const w = opts.window();
    if (w && !w.isDestroyed()) w.webContents.send(channel, payload);
  };

  const onMessage = (msg: ServiceMessage) => {
    switch (msg.type) {
      case 'ready':
        sdlVersion = msg.sdlVersion;
        error = msg.controller ? null : 'SDL controller subsystem failed to start';
        console.log(`[controllers] SDL ${msg.sdlVersion} ready (controller: ${msg.controller})`);
        break;
      case 'controllers':
        controllers = msg.list;
        toUi('controllers:list', controllers);
        break;
      case 'log':
        console.log(`[controllers] ${msg.message}`);
        break;
      case 'action': {
        const w = opts.window();
        if (!w) return;
        const inFront = w.isFocused() && !w.isMinimized();
        if (inFront) {
          toUi('controllers:action', { action: msg.action, device: msg.device, repeat: msg.repeat });
        } else if (msg.action === 'guide' && !msg.repeat && opts.psButtonInGame() === 'guide') {
          // PS button over a game: bring Blades forward with the guide open.
          raiseWindow(w);
          toUi('controllers:action', { action: 'guide', device: msg.device, repeat: false, fromBackground: true });
        }
        // Everything else is ignored while a game has focus, so the launcher never moves behind it.
        break;
      }
    }
  };

  const spawn = () => {
    child = utilityProcess.fork(path.join(dir, 'controller-service.cjs'), [], {
      serviceName: 'Blades controllers',
      stdio: 'inherit',
    });
    child.on('message', onMessage);
    child.on('exit', (code) => {
      child = null;
      controllers = [];
      toUi('controllers:list', controllers);
      if (quitting) return;
      error = `Controller service stopped (code ${code})`;
      if (restarts++ < 5) setTimeout(spawn, 2000 * restarts);
    });
  };
  spawn();

  return {
    command: (cmd) => child?.postMessage(cmd),
    list: () => controllers,
    status: () => ({ running: !!child, sdlVersion, error }),
  };
}
