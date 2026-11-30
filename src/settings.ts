import { useSyncExternalStore } from 'react';
import { input } from './input/InputManager';
import { sounds } from './audio/sounds';

export type GlyphPref = 'auto' | 'ps' | 'xbox' | 'keyboard';
/** What the PS button does while a game is running. */
export type PsButtonMode = 'guide' | 'steam';
export type LightbarMode = 'blade' | 'blue' | 'red' | 'green' | 'purple' | 'white' | 'off';

export interface Settings {
  soundVolume: number;   // 0..1
  sounds: boolean;
  glyphs: GlyphPref;
  swapConfirm: boolean;  // ○ confirms, ✕ goes back
  navRumble: boolean;
  lightbar: LightbarMode;
  rumbleStrength: number; // 0 (off) .. 1
  psButtonInGame: PsButtonMode;
  showBoot: boolean;
  /** Use a sound pack from disk when one is found (else built-in sounds). */
  useSoundPack: boolean;
  /** Folder path of the chosen dashboard theme, or null for the plain blades. */
  theme: string | null;
  /** Last signed-in profile (Steam ID) and whether to sign it in automatically at start. */
  lastProfile: string | null;
  autoSignIn: boolean;
}

const DEFAULTS: Settings = {
  soundVolume: 0.7,
  sounds: true,
  glyphs: 'ps',
  swapConfirm: false,
  navRumble: true,
  lightbar: 'blade',
  rumbleStrength: 0.6,
  psButtonInGame: 'guide',
  showBoot: true,
  useSoundPack: true,
  theme: null,
  lastProfile: null,
  autoSignIn: false,
};

const KEY = 'blades.settings';
let state: Settings = { ...DEFAULTS, ...safeParse(localStorage.getItem(KEY)) };
const subs = new Set<() => void>();

function safeParse(s: string | null): Partial<Settings> {
  try { return s ? JSON.parse(s) : {}; } catch { return {}; }
}

function apply(s: Settings) {
  sounds.setVolume(s.soundVolume);
  sounds.enabled = s.sounds;
  sounds.usePack = s.useSoundPack;
  input.swapConfirm = s.swapConfirm;
  window.blades?.syncSettings({ psButtonInGame: s.psButtonInGame });
}
apply(state);

export function getSettings() { return state; }

export function updateSettings(patch: Partial<Settings>) {
  state = { ...state, ...patch };
  localStorage.setItem(KEY, JSON.stringify(state));
  apply(state);
  subs.forEach((fn) => fn());
}

export function useSettings(): Settings {
  return useSyncExternalStore((fn) => (subs.add(fn), () => subs.delete(fn)), () => state);
}
