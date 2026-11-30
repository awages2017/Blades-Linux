import { net, protocol } from 'electron';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import type { ThemeInfo } from '../shared/themes';

/**
 * Dashboard themes: folders holding Wallpaper1-4 + Thumbnail images, the layout used by the
 * Xbox 360 Themes Archive (Wallpaper1 = main, 2 = games, 3 = media, 4 = system).
 */
export const THEME_SCHEME = 'blades-theme';
const IMAGE = /\.(png|jpe?g|webp)$/i;
const MAX_DEPTH = 5;

/** Only files the scanner found can be served. */
const allowed = new Map<string, string>(); // path -> mime type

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

export function registerThemeScheme() {
  protocol.registerSchemesAsPrivileged([
    { scheme: THEME_SCHEME, privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } },
  ]);
}

export function handleThemeScheme() {
  protocol.handle(THEME_SCHEME, async (req) => {
    const file = decodeURIComponent(new URL(req.url).pathname.slice(1));
    const mime = allowed.get(file);
    if (!mime) return new Response('Not found', { status: 404 });
    const res = await net.fetch(pathToFileURL(file).toString());
    return new Response(res.body, { headers: { 'content-type': mime, 'access-control-allow-origin': '*', 'cache-control': 'max-age=86400' } });
  });
}

const urlFor = (file: string) => {
  const ext = path.extname(file).toLowerCase();
  allowed.set(file, ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg');
  return `${THEME_SCHEME}://local/${encodeURIComponent(file)}`;
};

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
  allowed.clear();
  const roots = themeRoots();
  const themes: ThemeInfo[] = [];
  const seen = new Set<string>();
  for (const root of roots) await scanDir(root, 0, themes, seen);
  themes.sort((a, b) => a.game.localeCompare(b.game) || a.name.localeCompare(b.name));
  return { roots, themes };
}
