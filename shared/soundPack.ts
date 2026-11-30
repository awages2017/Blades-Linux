/**
 * Sound pack file naming. A pack is a folder of audio files; each UI sound is matched
 * by our own name (e.g. "select.wav") or by the names used by the
 * Xbox 360 Blades Millennium sound plugin (e.g. "x360_select.wav").
 */
export const SOUND_NAMES = [
  'move', 'select', 'back', 'blade', 'guideOpen', 'guideClose',
  'signIn', 'notify', 'error', 'boot', 'toggle', 'launch', 'inactive', 'key',
] as const;
export type SoundName = (typeof SOUND_NAMES)[number];

export const PACK_ALIASES: Record<string, SoundName> = {
  x360_focus: 'move',
  x360_select: 'select',
  x360_back: 'back',
  x360_guide_open: 'guideOpen',
  x360_guide_close: 'guideClose',
  x360_notify: 'notify',
  x360_launch: 'launch',
  x360_inactive: 'inactive',
  x360_key: 'key',
  nxe_unlock: 'signIn',
};

export const AUDIO_EXT = /\.(wav|ogg|mp3|flac)$/i;

/** Map a file name to the UI sound it replaces, or null. */
export function soundForFile(file: string): SoundName | null {
  if (!AUDIO_EXT.test(file)) return null;
  const base = file.replace(AUDIO_EXT, '');
  if (base in PACK_ALIASES) return PACK_ALIASES[base];
  const lower = base.toLowerCase();
  return SOUND_NAMES.find((n) => n.toLowerCase() === lower) ?? null;
}
