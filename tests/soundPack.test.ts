import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { soundForFile } from '../shared/soundPack';
import { loadSoundPack } from '../electron/soundPack';

describe('soundForFile', () => {
  it('maps Xbox 360 Blades plugin file names', () => {
    expect(soundForFile('x360_focus.wav')).toBe('move');
    expect(soundForFile('x360_guide_open.wav')).toBe('guideOpen');
    expect(soundForFile('nxe_unlock.wav')).toBe('signIn');
  });
  it('maps our own names, case-insensitively', () => {
    expect(soundForFile('select.ogg')).toBe('select');
    expect(soundForFile('GuideClose.wav')).toBe('guideClose');
  });
  it('ignores unrelated files', () => {
    expect(soundForFile('readme.txt')).toBeNull();
    expect(soundForFile('deck_ui_click.wav')).toBeNull();
  });
});

describe('loadSoundPack', () => {
  const old = { ...process.env };
  let tmp = '';
  afterEach(async () => {
    process.env = { ...old };
    if (tmp) await fs.rm(tmp, { recursive: true, force: true });
  });

  it('prefers the custom folder', async () => {
    tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'blades-'));
    process.env.XDG_CONFIG_HOME = path.join(tmp, 'config');
    process.env.XDG_DATA_HOME = path.join(tmp, 'data');
    const dir = path.join(tmp, 'config/blades-linux/sounds');
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, 'x360_select.wav'), 'RIFF');
    await fs.writeFile(path.join(dir, 'notes.txt'), 'x');
    const pack = await loadSoundPack();
    expect(pack?.sounds.map((s) => s.name)).toEqual(['select']);
    expect(pack?.source).toContain('Custom sound pack');
  });

  it("only takes the 360 files from Steam's sound folder", async () => {
    tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'blades-'));
    process.env.XDG_CONFIG_HOME = path.join(tmp, 'config');
    process.env.XDG_DATA_HOME = path.join(tmp, 'data');
    const dir = path.join(tmp, 'data/Steam/steamui/sounds');
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, 'x360_back.wav'), 'RIFF');
    await fs.writeFile(path.join(dir, 'select.wav'), 'RIFF'); // a Steam-named file, not ours
    const pack = await loadSoundPack();
    expect(pack?.sounds.map((s) => s.name)).toEqual(['back']);
  });
});
