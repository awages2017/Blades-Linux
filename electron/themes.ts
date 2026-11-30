import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import type { ThemeInfo } from '../shared/themes';
import { imageUrl } from './files';

/**
 * Dashboard themes: folders holding Wallpaper1-4 + Thumbnail images, the layout used by the
 * Xbox 360 Themes Archive (Wallpaper1 = main, 2 = games, 3 = media, 4 = system).
 */
const IMAGE = /\.(png|jpe?g|webp)$/i;
const MAX_DEPTH = 5;

export function themeRoots(): string[] {
  const home = os.homedir();
  const config = process.env.XDG_CONFIG_HOME ?? path.join(home, '.config');
  const data = process.env.XDG_DATA_HOME ?? path.join(home, '.local/share');
  return [
    path.join(config, 'blades-linux/themes'),
    path.join(data, 'blades-linux/themes'),
    path.join(home, 'Downloads/Xbox 360 Themes'),
    path.join(home, 'Downloads/Xbox_360_Themes_Archivev.1'),
    path.join(home, 'Downloads/Xbox_360_Themes_Archivev.1/Xbox 360 Themes'),
  ];
}

const urlFor = imageUrl;

/** "Halo 3 (4D5307E6)" -> "Halo 3" */
const cleanGame = (dir: string) => dir.replace(/\s*\([0-9A-F]{8}\)\s*$/i, '').trim();

async function scanDir(dir: string, depth: number, out: ThemeInfo[], seen: Set<string>) {
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }
  const files = new Map(entries.filter((e) => e.isFile() && IMAGE.test(e.name)).map((e) => [e.name.toLowerCase().replace(IMAGE, ''), e.name]));
  if (files.has('wallpaper1')) {
    if (seen.has(dir)) return;
    seen.add(dir);
    const pick = (key: string) => (files.has(key) ? urlFor(path.join(dir, files.get(key)!)) : null);
    const main = pick('wallpaper1')!;
    out.push({
      id: dir,
      name: path.basename(dir),
      game: cleanGame(path.basename(path.dirname(dir))),
      thumbnail: pick('thumbnail') ?? main,
      wallpapers: [main, pick('wallpaper2') ?? main, pick('wallpaper3') ?? main, pick('wallpaper4') ?? main],
    });
    return;
  }
  if (depth >= MAX_DEPTH) return;
  await Promise.all(entries.filter((e) => e.isDirectory() && !e.name.startsWith('.')).map((e) => scanDir(path.join(dir, e.name), depth + 1, out, seen)));
}

export async function listThemes(): Promise<{ roots: string[]; themes: ThemeInfo[] }> {
  const roots = themeRoots();
  const themes: ThemeInfo[] = [];
  const seen = new Set<string>();
  for (const root of roots) await scanDir(root, 0, themes, seen);
  themes.sort((a, b) => a.game.localeCompare(b.game) || a.name.localeCompare(b.name));
  return { roots, themes };
}
