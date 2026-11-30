import type { Action, DeviceKind } from './actions';

type ActionListener = (action: Action, info: { repeat: boolean; device: DeviceKind }) => void;
type DeviceListener = (device: DeviceKind) => void;

const KEYMAP: Record<string, Action> = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right',
  Enter: 'confirm', Space: 'confirm', NumpadEnter: 'confirm',
  Escape: 'back', Backspace: 'back',
  KeyR: 'option', KeyF: 'details', KeyM: 'menu', KeyV: 'view',
  KeyG: 'guide', Home: 'guide',
  KeyQ: 'prevBlade', KeyE: 'nextBlade',
  PageUp: 'pageUp', PageDown: 'pageDown',
};

/** W3C "standard" gamepad mapping button index → action. */
const PAD_BUTTONS: Record<number, Action> = {
  0: 'confirm', 1: 'back', 2: 'option', 3: 'details',
  4: 'prevBlade', 5: 'nextBlade', 6: 'pageUp', 7: 'pageDown',
  8: 'view', 9: 'menu',
  12: 'up', 13: 'down', 14: 'left', 15: 'right',
  16: 'guide',
};

const REPEATABLE = new Set<Action>(['up', 'down', 'left', 'right', 'pageUp', 'pageDown']);
const REPEAT_DELAY = 380;
const REPEAT_RATE = 95;
const REPEAT_FAST = 45;
const REPEAT_ACCEL_AFTER = 1400;
const STICK_THRESHOLD = 0.55;

export function deviceFromId(id: string): DeviceKind {
  const s = id.toLowerCase();
  if (s.includes('045e') || s.includes('xbox') || s.includes('x-box') || s.includes('xinput')) return 'xbox';
  // Sony vendor id 054c; DS4 reports as "Sony ... Wireless Controller".
  if (s.includes('054c') || s.includes('sony') || s.includes('dualsense') || s.includes('dualshock') || s.includes('playstation'))
    return 'ps';
  return 'generic';
}

interface Held { since: number; last: number }

class InputManager {
  private listeners = new Set<ActionListener>();
  private deviceListeners = new Set<DeviceListener>();
  private held = new Map<string, Held>();
  private prevPressed = new Map<string, boolean>();
  private raf = 0;
  private started = false;
  device: DeviceKind = 'keyboard';
  swapConfirm = false;
  padConnected = false;
  /** True while the SDL service handles controllers; the Gamepad API is then ignored. */
  externalPads = false;

  start() {
    if (this.started) return;
    this.started = true;
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('gamepadconnected', () => (this.padConnected = true));
    window.addEventListener('gamepaddisconnected', () => (this.padConnected = navigator.getGamepads().some(Boolean)));
    const loop = () => {
      this.pollGamepads();
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() {
    window.removeEventListener('keydown', this.onKeyDown);
    cancelAnimationFrame(this.raf);
    this.started = false;
  }

  onAction(fn: ActionListener) {
    this.listeners.add(fn);
    return () => void this.listeners.delete(fn);
  }

  onDevice(fn: DeviceListener) {
    this.deviceListeners.add(fn);
    return () => void this.deviceListeners.delete(fn);
  }

  /** Entry point for externally sourced input (e.g. SDL in the main process). */
  inject(action: Action, device: DeviceKind, repeat = false) {
    this.setDevice(device);
    this.emit(action, repeat);
  }

  private setDevice(d: DeviceKind) {
    if (d === this.device) return;
    this.device = d;
    this.deviceListeners.forEach((fn) => fn(d));
  }

  private emit(action: Action, repeat: boolean) {
    if (this.swapConfirm && this.device !== 'keyboard') {
      if (action === 'confirm') action = 'back';
      else if (action === 'back') action = 'confirm';
    }
    this.listeners.forEach((fn) => fn(action, { repeat, device: this.device }));
  }

  private onKeyDown = (e: KeyboardEvent) => {
    const action = KEYMAP[e.code];
    if (!action) return;
    // Let text fields keep their keys.
    const t = e.target as HTMLElement | null;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA') && !['Escape', 'ArrowUp', 'ArrowDown', 'Enter'].includes(e.code)) return;
    e.preventDefault();
    if (e.repeat && !REPEATABLE.has(action)) return;
    this.setDevice('keyboard');
    this.emit(action, e.repeat);
  };

  private pollGamepads() {
    if (this.externalPads) return;
    const pads = navigator.getGamepads?.() ?? [];
    const now = performance.now();
    for (const pad of pads) {
      if (!pad || !pad.connected) continue;
      const kind = deviceFromId(pad.id);
      const pressed = new Map<Action, boolean>();
      pad.buttons.forEach((b, i) => {
        const a = PAD_BUTTONS[i];
        if (a && (b.pressed || b.value > 0.5)) pressed.set(a, true);
      });
      const [lx = 0, ly = 0] = pad.axes;
      if (ly < -STICK_THRESHOLD) pressed.set('up', true);
      if (ly > STICK_THRESHOLD) pressed.set('down', true);
      if (lx < -STICK_THRESHOLD) pressed.set('left', true);
      if (lx > STICK_THRESHOLD) pressed.set('right', true);

      for (const action of Object.values(PAD_BUTTONS).concat(['up', 'down', 'left', 'right'])) {
        const key = `${pad.index}:${action}`;
        const isDown = pressed.get(action as Action) ?? false;
        const wasDown = this.prevPressed.get(key) ?? false;
        if (isDown && !wasDown) {
          this.setDevice(kind);
          this.held.set(key, { since: now, last: now });
          this.emit(action as Action, false);
        } else if (isDown && wasDown && REPEATABLE.has(action as Action)) {
          const h = this.held.get(key)!;
          const rate = now - h.since > REPEAT_ACCEL_AFTER ? REPEAT_FAST : REPEAT_RATE;
          if (now - h.since > REPEAT_DELAY && now - h.last > rate) {
            h.last = now;
            this.emit(action as Action, true);
          }
        } else if (!isDown && wasDown) {
          this.held.delete(key);
        }
        this.prevPressed.set(key, isDown);
      }
    }
  }
}

export const input = new InputManager();
