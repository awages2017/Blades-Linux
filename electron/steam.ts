import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { parseVdf, vdfGet, type VdfObject } from '../shared/vdf';
import type { SteamUser } from '../shared/profiles';
import { imageUrl } from './files';

/** Steam install locations, native first, then Flatpak. */
export function steamRootCandidates(): string[] {
  const home = os.homedir();
  const data = process.env.XDG_DATA_HOME ?? path.join(home, '.local/share');
  return [
    path.join(data, 'Steam'),
    path.join(home, '.steam/steam'),
    path.join(home, '.steam/root'),
    path.join(home, '.var/app/com.valvesoftware.Steam/.local/share/Steam'),
  ];
}

const exists = (p: string) => fs.access(p).then(() => true, () => false);

export async function findSteamRoot(): Promise<string | null> {
  for (const dir of steamRootCandidates()) {
    if (await exists(path.join(dir, 'config/loginusers.vdf'))) return fs.realpath(dir);
    if (await exists(path.join(dir, 'steamapps'))) return fs.realpath(dir);
  }
  return null;
}

/** Parses loginusers.vdf into accounts, most recently used first. */
export function parseLoginUsers(text: string): Omit<SteamUser, 'avatar'>[] {
  const users = vdfGet(parseVdf(text), 'users');
  if (!users || typeof users === 'string') return [];
  return Object.entries(users)
    .filter((e): e is [string, VdfObject] => typeof e[1] === 'object' && /^\d+$/.test(e[0]))
    .map(([steamId, u]) => ({
      steamId,
      accountName: String(vdfGet(u, 'AccountName') ?? ''),
      personaName: String(vdfGet(u, 'PersonaName') ?? vdfGet(u, 'AccountName') ?? 'Steam user'),
      mostRecent: vdfGet(u, 'MostRecent') === '1',
      timestamp: Number(vdfGet(u, 'Timestamp') ?? 0),
    }))
    .sort((a, b) => Number(b.mostRecent) - Number(a.mostRecent) || b.timestamp - a.timestamp);
}

/** Steam accounts that have signed in on this PC, with their cached profile pictures. */
export async function readSteamUsers(): Promise<SteamUser[]> {
  const root = await findSteamRoot();
  if (!root) return [];
  let text: string;
  try {
    text = await fs.readFile(path.join(root, 'config/loginusers.vdf'), 'utf8');
  } catch {
    return [];
  }
  return Promise.all(
    parseLoginUsers(text).map(async (u) => {
      let avatar: string | null = null;
      for (const ext of ['png', 'jpg']) {
        const file = path.join(root, 'config/avatarcache', `${u.steamId}.${ext}`);
        if (await exists(file)) {
          avatar = imageUrl(file);
          break;
        }
      }
      return { ...u, avatar };
    }),
  );
}
