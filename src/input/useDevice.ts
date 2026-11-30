import { useSyncExternalStore } from 'react';
import { input } from './InputManager';
import type { DeviceKind } from './actions';
import { useSettings } from '../settings';

export function useLastDevice(): DeviceKind {
  return useSyncExternalStore((fn) => input.onDevice(fn), () => input.device);
}

/** The glyph family to draw, honouring the user's preference. */
export function useGlyphFamily(): 'ps' | 'xbox' | 'keyboard' {
  const pref = useSettings().glyphs;
  const device = useLastDevice();
  if (pref !== 'auto') return pref;
  if (device === 'keyboard') return 'keyboard';
  return device === 'xbox' ? 'xbox' : 'ps';
}
