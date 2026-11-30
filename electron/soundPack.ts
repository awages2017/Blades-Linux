import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { soundForFile, type SoundName } from '../shared/soundPack';

export interface PackSound { name: SoundName; file: string; data: Uint8Array }
export interface SoundPack { source: string; sounds: PackSound[] }

const home = os.homedir();

/** Folders searched in order; the first one with any matching files wins. */
export function soundPackDirs(): { label: string; dir: string }[] {
  const config = process.env.XDG_CONFIG_HOME ?? path.join(home, '.config');
  const data = process.env.XDG_DATA_HOME ?? path.join(home, '.local/share');
  return [
    { label: 'Custom sound pack', dir: path.join(config, 'blades-linux/sounds') },
    // Installed by the Xbox 360 Blades Millennium plugin for Steam.
    { label: 'Steam (Xbox 360 Blades sounds)', dir: path.join(data, 'Steam/steamui/sounds') },
    { label: 'Steam (Xbox 360 Blades sounds)', dir: path.join(home, '.steam/steam/steamui/sounds') },
  ];
}

export async function loadSoundPack(): Promise<SoundPack | null> {
  for (const { label, dir } of soundPackDirs()) {
    let files: string[];
    try {
      files = await fs.readdir(dir);
    } catch {
      continue;
    }
    // In Steam's folder only take the 360 files, not Steam's own sounds.
    const candidates = files.filter((f) => soundForFile(f) && (!dir.includes('steamui') || /^(x360_|nxe_)/.test(f)));
    if (!candidates.length) continue;
    const sounds: PackSound[] = [];
    for (const file of candidates) {
      try {
        const data = await fs.readFile(path.join(dir, file));
        sounds.push({ name: soundForFile(file)!, file, data: new Uint8Array(data) });
      } catch {
        /* unreadable file: skip */
      }
    }
    if (sounds.length) return { source: `${label} — ${dir}`, sounds };
  }
  return null;
}
