import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import type { BrowserWindow } from 'electron';

const run = (cmd: string, args: string[]) =>
  new Promise<string>((resolve) => execFile(cmd, args, { timeout: 3000 }, (_e, out) => resolve(String(out ?? ''))));

const isKde = () => /kde/i.test(process.env.XDG_CURRENT_DESKTOP ?? '');

/**
 * KWin script that activates the Blades window. Works on Plasma 5 and 6, X11 and Wayland,
 * where normal apps aren't allowed to steal focus from a fullscreen game.
 */
const KWIN_SCRIPT = `
const list = workspace.windowList ? workspace.windowList() : workspace.clientList();
for (const w of list) {
  const cls = String(w.resourceClass || '').toLowerCase();
  if (cls.includes('blades') || w.caption === 'Blades') {
    w.minimized = false;
    if ('activeWindow' in workspace) workspace.activeWindow = w; else workspace.activeClient = w;
  }
}`;

async function kwinActivate() {
  const file = path.join(os.tmpdir(), 'blades-raise.js');
  await fs.writeFile(file, KWIN_SCRIPT);
  const dbus = (objectPath: string, method: string, ...args: string[]) =>
    run('dbus-send', ['--session', '--print-reply=literal', '--dest=org.kde.KWin', objectPath, method, ...args]);
  await dbus('/Scripting', 'org.kde.kwin.Scripting.unloadScript', 'string:blades-raise');
  const out = await dbus('/Scripting', 'org.kde.kwin.Scripting.loadScript', `string:${file}`, 'string:blades-raise');
  const id = /int32\s+(-?\d+)/.exec(out)?.[1];
  if (!id || id === '-1') return;
  // Plasma 6 path first, then Plasma 5.
  await dbus(`/Scripting/Script${id}`, 'org.kde.kwin.Script.run');
  await dbus(`/${id}`, 'org.kde.kwin.Script.run');
  setTimeout(() => void dbus('/Scripting', 'org.kde.kwin.Scripting.unloadScript', 'string:blades-raise'), 1500);
}

export function raiseWindow(win: BrowserWindow) {
  if (win.isMinimized()) win.restore();
  win.show();
  win.setAlwaysOnTop(true, 'screen-saver');
  win.focus();
  win.moveTop();
  setTimeout(() => !win.isDestroyed() && win.setAlwaysOnTop(false), 400);
  if (isKde()) void kwinActivate().catch(() => undefined);
}
