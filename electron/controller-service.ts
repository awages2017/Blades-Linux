/**
 * Controller service: runs SDL in its own process (Electron utilityProcess) so the native
 * library never touches the UI process, and keeps reading input while a game has focus.
 * Translates controller buttons into Blades actions and applies lightbar/rumble commands.
 */
import type { Action, DeviceKind } from '../src/input/actions';
import {
  describeController, isSteamVirtual,
  type ControllerInfo, type ServiceCommand, type ServiceMessage,
} from '../shared/controller';

// SDL reads these hints from the environment at init; they must be set before loading it.
process.env.SDL_VIDEODRIVER ??= 'dummy';
process.env.SDL_AUDIODRIVER ??= 'dummy';
process.env.SDL_JOYSTICK_ALLOW_BACKGROUND_EVENTS = '1';
process.env.SDL_JOYSTICK_HIDAPI_PS5_RUMBLE = '1';   // rumble + lightbar over Bluetooth
process.env.SDL_JOYSTICK_HIDAPI_PS4_RUMBLE = '1';
process.env.SDL_JOYSTICK_HIDAPI_PS5_PLAYER_LED = '1';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const sdl = require('@kmamal/sdl') as typeof import('@kmamal/sdl');

type Instance = ReturnType<typeof sdl.controller.openDevice>;
type Device = (typeof sdl.controller.devices)[number];

const parentPort = (process as unknown as { parentPort?: { postMessage(m: unknown): void; on(e: 'message', fn: (e: { data: unknown }) => void): void } }).parentPort;
function send(msg: ServiceMessage) {
  if (parentPort) parentPort.postMessage(msg);
  else console.log(JSON.stringify(msg));
}

const BUTTONS: Record<string, Action> = {
  a: 'confirm', b: 'back', x: 'option', y: 'details',
  leftShoulder: 'prevBlade', rightShoulder: 'nextBlade',
  back: 'view', start: 'menu', guide: 'guide', touchpad: 'view',
  dpadUp: 'up', dpadDown: 'down', dpadLeft: 'left', dpadRight: 'right',
};
const REPEATABLE = new Set<Action>(['up', 'down', 'left', 'right', 'pageUp', 'pageDown']);
const REPEAT_DELAY = 380;
const REPEAT_RATE = 95;
const REPEAT_FAST = 45;
const ACCEL_AFTER = 1400;
const STICK_ON = 0.55;
const STICK_OFF = 0.4;
const TRIGGER_ON = 0.6;
const TRIGGER_OFF = 0.4;

interface Pad {
  instance: Instance;
  device: Device;
  info: ControllerInfo;
  held: Map<Action, { since: number; last: number }>;
}

const pads = new Map<number, Pad>();

function emit(pad: Pad, action: Action, repeat: boolean) {
  send({ type: 'action', action, device: pad.info.kind as DeviceKind, repeat });
}

function press(pad: Pad, action: Action) {
  if (pad.held.has(action)) return;
  const now = Date.now();
  pad.held.set(action, { since: now, last: now });
  emit(pad, action, false);
}

function release(pad: Pad, action: Action) {
  pad.held.delete(action);
}

function publish() {
  send({ type: 'controllers', list: [...pads.values()].map((p) => p.info) });
}

function open(device: Device) {
  if (pads.has(device.id) || isSteamVirtual(device)) return;
  let instance: Instance;
  try {
    instance = sdl.controller.openDevice(device);
  } catch (err) {
    send({ type: 'log', message: `Could not open ${device.name}: ${(err as Error).message}` });
    return;
  }
  const { kind, model } = describeController(device);
  const pad: Pad = {
    instance,
    device,
    held: new Map(),
    info: {
      id: device.id,
      name: device.name ?? model,
      kind,
      model,
      power: instance.power ?? null,
      hasLed: !!instance.hasLed,
      hasRumble: !!instance.hasRumble,
      hasRumbleTriggers: !!instance.hasRumbleTriggers,
    },
  };
  pads.set(device.id, pad);

  instance.on('buttonDown', ({ button }: { button: string }) => {
    const a = BUTTONS[button];
    if (a) press(pad, a);
  });
  instance.on('buttonUp', ({ button }: { button: string }) => {
    const a = BUTTONS[button];
    if (a) release(pad, a);
  });
  instance.on('axisMotion', ({ axis, value }: { axis: string; value: number }) => {
    const pair = (neg: Action, pos: Action) => {
      if (value <= -STICK_ON) press(pad, neg);
      else if (value > -STICK_OFF) release(pad, neg);
      if (value >= STICK_ON) press(pad, pos);
      else if (value < STICK_OFF) release(pad, pos);
    };
    if (axis === 'leftStickX') pair('left', 'right');
    else if (axis === 'leftStickY') pair('up', 'down');
    else if (axis === 'leftTrigger' || axis === 'rightTrigger') {
      const a: Action = axis === 'leftTrigger' ? 'pageUp' : 'pageDown';
      if (value >= TRIGGER_ON) press(pad, a);
      else if (value < TRIGGER_OFF) release(pad, a);
    }
  });
  instance.on('powerUpdate', ({ power }: { power: ControllerInfo['power'] }) => {
    pad.info.power = power;
    publish();
  });
  instance.on('close', () => {
    pads.delete(device.id);
    publish();
  });
  publish();
}

// Key repeat for held directions / triggers.
setInterval(() => {
  const now = Date.now();
  for (const pad of pads.values()) {
    for (const [action, h] of pad.held) {
      if (!REPEATABLE.has(action)) continue;
      const rate = now - h.since > ACCEL_AFTER ? REPEAT_FAST : REPEAT_RATE;
      if (now - h.since > REPEAT_DELAY && now - h.last >= rate) {
        h.last = now;
        emit(pad, action, true);
      }
    }
  }
}, 15);

function handle(cmd: ServiceCommand) {
  for (const pad of pads.values()) {
    const c = pad.instance;
    try {
      if (cmd.type === 'led' && pad.info.hasLed) c.setLed(cmd.r / 255, cmd.g / 255, cmd.b / 255);
      else if (cmd.type === 'rumble' && pad.info.hasRumble) c.rumble(cmd.low, cmd.high, cmd.ms);
      else if (cmd.type === 'rumbleTriggers' && pad.info.hasRumbleTriggers) c.rumbleTriggers(cmd.left, cmd.right, cmd.ms);
    } catch (err) {
      send({ type: 'log', message: `${cmd.type} failed: ${(err as Error).message}` });
    }
  }
}

parentPort?.on('message', (e) => handle(e.data as ServiceCommand));

const v = sdl.info.version.runtime;
send({
  type: 'ready',
  sdlVersion: `${v.major}.${v.minor}.${v.patch}`,
  joystick: sdl.info.initialized.joystick,
  controller: sdl.info.initialized.controller,
});
sdl.controller.on('deviceAdd', ({ device }: { device: Device }) => open(device));
sdl.controller.on('deviceRemove', ({ device }: { device: Device }) => {
  pads.get(device.id)?.instance.close();
});
sdl.controller.devices.forEach(open);
publish();
