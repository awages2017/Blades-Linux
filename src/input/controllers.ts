import { useSyncExternalStore } from 'react';
import type { ControllerInfo, PowerLevel } from '../../shared/controller';
import { input } from './InputManager';
import { notify } from '../ui/toast';

/** Live list of controllers reported by the SDL service (empty in the browser build). */
let list: ControllerInfo[] = [];
const subs = new Set<() => void>();
let lastWarned = new Map<number, PowerLevel>();
/** Set when the guide was raised by the PS button from behind a game. */
export const guideOrigin = { fromBackground: false };

function setList(next: ControllerInfo[]) {
  const prevIds = new Set(list.map((c) => c.id));
  for (const c of next) {
    if (!prevIds.has(c.id)) notify(`${c.model} connected`, batteryLabel(c.power), '🎮');
    const low = c.power === 'low' || c.power === 'empty';
    if (low && lastWarned.get(c.id) !== c.power) notify(`${c.model} battery low`, 'Plug in your controller soon', '🔋');
    lastWarned.set(c.id, c.power);
  }
  for (const c of list) if (!next.some((n) => n.id === c.id)) notify(`${c.model} disconnected`, undefined, '🎮');
  list = next;
  // SDL owns controller input when it sees any pad; stop reading the browser Gamepad API to avoid double input.
  input.externalPads = next.length > 0;
  subs.forEach((f) => f());
}

export function startControllerBridge() {
  const api = window.blades?.controllers;
  if (!api) return () => undefined;
  void api.list().then((l) => {
    lastWarned = new Map(l.map((c) => [c.id, c.power]));
    list = l;
    input.externalPads = l.length > 0;
    subs.forEach((f) => f());
  });
  const offList = api.onList(setList);
  const offAction = api.onAction((a) => {
    if (a.fromBackground) guideOrigin.fromBackground = true;
    input.inject(a.action, a.device, a.repeat);
  });
  return () => {
    offList();
    offAction();
  };
}

export function useControllers(): ControllerInfo[] {
  return useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => list);
}

export function batteryLabel(p: PowerLevel) {
  switch (p) {
    case 'wired': return 'Wired';
    case 'full': case 'max': return 'Battery full';
    case 'medium': return 'Battery medium';
    case 'low': return 'Battery low';
    case 'empty': return 'Battery empty';
    default: return 'Battery unknown';
  }
}

export function batteryBars(p: PowerLevel): number {
  return p === 'full' || p === 'max' ? 3 : p === 'medium' ? 2 : p === 'low' ? 1 : p === 'empty' ? 0 : -1;
}
