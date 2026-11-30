import { useEffect, useState, useSyncExternalStore } from 'react';
import type { ThemeInfo } from '../shared/themes';
import { useSettings } from './settings';

/** Installed dashboard themes (scanned by the main process) and their derived accent colours. */
interface State { loaded: boolean; roots: string[]; themes: ThemeInfo[] }
let state: State = { loaded: false, roots: [], themes: [] };
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

export async function loadThemes() {
  const res = await window.blades?.listThemes();
  state = { loaded: true, roots: res?.roots ?? [], themes: res?.themes ?? [] };
  emit();
  return state;
}

export function useThemes(): State {
  return useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => state);
}

/** The theme chosen in settings, if it is installed. */
export function useCurrentTheme(): ThemeInfo | null {
  const { theme } = useSettings();
  const { themes } = useThemes();
  return theme ? themes.find((t) => t.id === theme) ?? null : null;
}

export interface Accent { c: string; cd: string }
const accents = new Map<string, Promise<Accent | null>>();

/**
 * Picks a representative colour from a wallpaper: an average weighted towards saturated,
 * mid-bright pixels, then nudged into a range that works as a blade colour.
 */
export function accentFor(url: string): Promise<Accent | null> {
  let p = accents.get(url);
  if (!p) {
    p = (async () => {
      try {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = url;
        await img.decode();
        const cv = document.createElement('canvas');
        cv.width = 48;
        cv.height = 27;
        const ctx = cv.getContext('2d', { willReadFrequently: true })!;
        ctx.drawImage(img, 0, 0, cv.width, cv.height);
        const d = ctx.getImageData(0, 0, cv.width, cv.height).data;
        let r = 0, g = 0, b = 0, w = 0;
        for (let i = 0; i < d.length; i += 4) {
          const R = d[i] / 255, G = d[i + 1] / 255, B = d[i + 2] / 255;
          const max = Math.max(R, G, B), min = Math.min(R, G, B);
          const sat = max === 0 ? 0 : (max - min) / max;
          const weight = sat * sat * (1 - Math.abs(max - 0.6)) + 0.02;
          r += R * weight; g += G * weight; b += B * weight; w += weight;
        }
        const [h, s] = rgbToHsl(r / w, g / w, b / w);
        const sat = Math.min(0.85, Math.max(0.45, s));
        return { c: hslToHex(h, sat, 0.46), cd: hslToHex(h, sat, 0.16) };
      } catch {
        return null;
      }
    })();
    accents.set(url, p);
  }
  return p;
}

export function useAccent(url: string | null): Accent | null {
  const [accent, setAccent] = useState<Accent | null>(null);
  useEffect(() => {
    let live = true;
    setAccent(null);
    if (url) void accentFor(url).then((a) => live && setAccent(a));
    return () => void (live = false);
  }, [url]);
  return accent;
}

function hslToHex(h: number, s: number, l: number) {
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return '#' + [f(0), f(8), f(4)].map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [Math.round(h * 60), s, l];
}
