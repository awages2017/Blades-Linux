import type { Action, DeviceKind } from '../src/input/actions';

export type PowerLevel = 'empty' | 'low' | 'medium' | 'full' | 'wired' | 'max' | null;

export interface ControllerInfo {
  id: number;
  name: string;
  kind: DeviceKind;            // 'ps' | 'xbox' | 'generic'
  model: string;               // e.g. "DualSense", "DualShock 4"
  power: PowerLevel;
  hasLed: boolean;
  hasRumble: boolean;
  hasRumbleTriggers: boolean;
}

export interface ControllerAction {
  action: Action;
  device: DeviceKind;
  repeat: boolean;
  /** True when the PS button raised Blades from behind a game. */
  fromBackground?: boolean;
}

/** Messages from the controller service (utility process) to the main process. */
export type ServiceMessage =
  | { type: 'ready'; sdlVersion: string; joystick: boolean; controller: boolean }
  | { type: 'action'; action: Action; device: DeviceKind; repeat: boolean }
  | { type: 'controllers'; list: ControllerInfo[] }
  | { type: 'log'; message: string };

/** Messages from the main process to the controller service. */
export type ServiceCommand =
  | { type: 'led'; r: number; g: number; b: number }
  | { type: 'rumble'; low: number; high: number; ms: number }
  | { type: 'rumbleTriggers'; left: number; right: number; ms: number };

export const VALVE_VENDOR = 0x28de;
export const SONY_VENDOR = 0x054c;
export const MICROSOFT_VENDOR = 0x045e;

const SONY_MODELS: Record<number, string> = {
  0x0ce6: 'DualSense',
  0x0df2: 'DualSense Edge',
  0x05c4: 'DualShock 4',
  0x09cc: 'DualShock 4',
  0x0ba0: 'DualShock 4 Adapter',
  0x0268: 'DualShock 3',
};

export function describeController(d: { type: string | null; vendor: number | null; product: number | null; name: string | null }): { kind: DeviceKind; model: string } {
  if (d.type === 'ps5' || d.type === 'ps4' || d.type === 'ps3' || d.vendor === SONY_VENDOR) {
    const model = (d.product != null && SONY_MODELS[d.product]) || (d.type === 'ps5' ? 'DualSense' : d.type === 'ps4' ? 'DualShock 4' : 'PlayStation controller');
    return { kind: 'ps', model };
  }
  if (d.type === 'xbox360' || d.type === 'xboxOne' || d.vendor === MICROSOFT_VENDOR) return { kind: 'xbox', model: 'Xbox controller' };
  return { kind: 'generic', model: d.name ?? 'Controller' };
}

/**
 * Steam creates virtual Xbox pads that mirror the real controller while Steam Input is on.
 * Reading both would double every press, so those are skipped.
 */
export function isSteamVirtual(d: { vendor: number | null; product: number | null; name: string | null }) {
  return d.vendor === VALVE_VENDOR && (d.product === 0x11ff || /steam virtual/i.test(d.name ?? ''));
}
