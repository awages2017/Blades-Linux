import { sounds } from '../audio/sounds';
import { onOff, SettingsPage, type OptionRow } from './SettingsPage';

const ROWS: OptionRow[] = [
  { key: 'sounds', label: 'UI sounds', help: 'Navigation clicks, blade whooshes and chimes.', options: onOff },
  {
    key: 'useSoundPack', label: 'Sound pack',
    help: 'Use sound files from ~/.config/blades-linux/sounds (or the Xbox 360 Blades sounds installed in Steam) when found.',
    options: [{ value: true, label: 'Sound pack if found' }, { value: false, label: 'Built-in sounds' }],
  },
  {
    key: 'soundVolume', label: 'Sound volume', help: 'Volume of launcher sounds only.', meter: true,
    options: Array.from({ length: 11 }, (_, i) => ({ value: i / 10, label: `${i * 10}%` })),
  },
  {
    key: 'glyphs', label: 'Button prompts', help: 'Which controller buttons are shown on screen.',
    options: [
      { value: 'ps', label: 'PlayStation' }, { value: 'auto', label: 'Match controller' },
      { value: 'xbox', label: 'Xbox' }, { value: 'keyboard', label: 'Keyboard' },
    ],
  },
  {
    key: 'psButtonInGame', label: 'PS button during games',
    help: 'Open the Blades guide over your game, or leave the PS button to Steam so it opens the Steam overlay.',
    options: [{ value: 'guide', label: 'Open Blades guide' }, { value: 'steam', label: 'Steam overlay' }],
  },
  { key: 'showBoot', label: 'Boot animation', help: 'Play the start-up animation on launch.', options: onOff },
];

export function LauncherSettings({ onClose }: { onClose: () => void }) {
  return (
    <SettingsPage
      title="Launcher Settings"
      rows={ROWS}
      onClose={onClose}
      actions={[
        { id: 'fullscreen', label: 'Toggle fullscreen', onSelect: () => window.blades?.toggleFullscreen() },
        { id: 'exit', label: 'Exit Blades', onSelect: () => window.blades?.quit() },
      ]}
      extraHelp={(key) =>
        key === 'useSoundPack' && (
          <div className="page-help-sub">{sounds.packSource ? `Loaded: ${sounds.packSource}` : 'No sound pack found — using built-in sounds.'}</div>
        )
      }
    />
  );
}
