import type { SoundName } from '../../shared/soundPack';
import { getSettings, type LightbarMode } from '../settings';

/** DualSense rumble + lightbar, driven from UI feedback events. No-op outside Electron. */
const send = (cmd: Parameters<NonNullable<typeof window.blades>['controllers']['command']>[0]) =>
  window.blades?.controllers.command(cmd);

const PATTERNS: Partial<Record<SoundName, { low: number; high: number; ms: number; nav?: boolean }>> = {
  move: { low: 0, high: 0.22, ms: 22, nav: true },
  select: { low: 0.25, high: 0.35, ms: 55 },
  back: { low: 0.15, high: 0.2, ms: 40 },
  blade: { low: 0.35, high: 0.15, ms: 90, nav: true },
  guideOpen: { low: 0.4, high: 0.3, ms: 110 },
  notify: { low: 0.5, high: 0.4, ms: 140 },
  inactive: { low: 0.3, high: 0, ms: 50 },
  error: { low: 0.6, high: 0, ms: 120 },
  launch: { low: 0.7, high: 0.6, ms: 260 },
};

export function hapticFor(name: SoundName) {
  const s = getSettings();
  const p = PATTERNS[name];
  if (!p || s.rumbleStrength <= 0 || (p.nav && !s.navRumble)) return;
  send({ type: 'rumble', low: Math.min(1, p.low * s.rumbleStrength * 1.6), high: Math.min(1, p.high * s.rumbleStrength * 1.6), ms: p.ms });
}

export function rumbleTest() {
  const k = Math.max(getSettings().rumbleStrength, 0.35);
  send({ type: 'rumble', low: 0.8 * k, high: 0.8 * k, ms: 450 });
  send({ type: 'rumbleTriggers', left: 0.7 * k, right: 0.7 * k, ms: 450 });
}

export const LIGHTBAR_COLORS: Record<Exclude<LightbarMode, 'blade'>, string> = {
  blue: '#0028ff', red: '#ff1020', green: '#10ff30', purple: '#a020ff', white: '#ffffff', off: '#000000',
};

let lastLight = '';
/** Applies the lightbar for the current mode; bladeColor is used in 'blade' mode. */
export function applyLightbar(bladeColor: string) {
  const mode = getSettings().lightbar;
  const hex = mode === 'blade' ? bladeColor : LIGHTBAR_COLORS[mode];
  if (hex === lastLight) return;
  lastLight = hex;
  const n = parseInt(hex.slice(1), 16);
  send({ type: 'led', r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 });
}
export function resetLightbarCache() {
  lastLight = '';
}
