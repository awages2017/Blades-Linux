import { useEffect, useRef, useState } from 'react';
import { sounds } from '../audio/sounds';
import { useInputLayer } from '../input/layers';
import { focusFirst, navigate } from '../nav/spatial';
import { updateSettings, useSettings, type Settings } from '../settings';
import { Hint } from '../ui/Glyph';

interface Row<K extends keyof Settings = keyof Settings> {
  key: K;
  label: string;
  help: string;
  options: { value: Settings[K]; label: string }[];
}

const onOff = [{ value: true, label: 'On' }, { value: false, label: 'Off' }];

const ROWS: Row[] = [
  { key: 'sounds', label: 'UI sounds', help: 'Navigation clicks, blade whooshes and chimes.', options: onOff },
  {
    key: 'useSoundPack', label: 'Sound pack',
    help: 'Use sound files from ~/.config/blades-linux/sounds (or the Xbox 360 Blades sounds installed in Steam) when found.',
    options: [{ value: true, label: 'Sound pack if found' }, { value: false, label: 'Built-in sounds' }],
  },
  {
    key: 'soundVolume', label: 'Sound volume', help: 'Volume of launcher sounds only.',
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
    key: 'swapConfirm', label: 'Confirm button', help: 'Which face button selects.',
    options: [{ value: false, label: '✕ selects, ○ goes back' }, { value: true, label: '○ selects, ✕ goes back' }],
  },
  {
    key: 'psButtonInGame', label: 'PS button during games',
    help: 'Open the Blades guide over your game, or leave the PS button to Steam so it opens the Steam overlay.',
    options: [{ value: 'guide', label: 'Open Blades guide' }, { value: 'steam', label: 'Steam overlay' }],
  },
  { key: 'navRumble', label: 'Navigation rumble', help: 'A light tick on the DualSense as you move.', options: onOff },
  { key: 'lightbarFollowsBlade', label: 'Lightbar matches blade', help: 'DualSense lightbar takes the colour of the current blade.', options: onOff },
  { key: 'showBoot', label: 'Boot animation', help: 'Play the start-up animation on launch.', options: onOff },
];

export function LauncherSettings({ onClose }: { onClose: () => void }) {
  const settings = useSettings();
  const scope = useRef<HTMLDivElement>(null);
  const [focusedKey, setFocusedKey] = useState<string>();

  useEffect(() => void focusFirst(scope.current), []);

  const step = (row: Row, dir: 1 | -1) => {
    const idx = row.options.findIndex((o) => o.value === settings[row.key]);
    const next = row.options[(idx + dir + row.options.length) % row.options.length];
    updateSettings({ [row.key]: next.value } as Partial<Settings>);
    sounds.play('toggle');
  };

  useInputLayer((action) => {
    if (action === 'guide') return false;
    if (action === 'back') {
      sounds.play('back');
      onClose();
      return true;
    }
    const focused = document.activeElement as HTMLElement | null;
    const row = ROWS.find((r) => r.key === focused?.dataset.navId);
    if (row && (action === 'left' || action === 'right')) {
      step(row, action === 'right' ? 1 : -1);
      return true;
    }
    if (action === 'up' || action === 'down') {
      if (navigate(action, scope.current) === 'moved') sounds.play('move');
      return true;
    }
    if (action === 'confirm') {
      navigate('confirm', scope.current);
      return true;
    }
    return true;
  });

  const helpRow = ROWS.find((r) => r.key === focusedKey);

  return (
    <div className="page" ref={scope}>
      <div className="page-title">Launcher Settings</div>
      <div className="settings-list" data-scroll>
        {ROWS.map((row) => {
          const opt = row.options.find((o) => o.value === settings[row.key]) ?? row.options[0];
          return (
            <button key={row.key} className="setting-row" data-nav data-nav-id={row.key} onClick={() => step(row, 1)} onFocus={() => setFocusedKey(row.key)}>
              <span className="setting-label">{row.label}</span>
              <span className="setting-value">
                <span className="chev">‹</span>
                {row.key === 'soundVolume'
                  ? <span className="meter"><span style={{ width: `${(settings.soundVolume as number) * 100}%` }} /></span>
                  : null}
                <span>{opt.label}</span>
                <span className="chev">›</span>
              </span>
            </button>
          );
        })}
        <button className="setting-row action" data-nav data-nav-id="fullscreen" onClick={() => window.blades?.toggleFullscreen()}>
          <span className="setting-label">Toggle fullscreen</span>
        </button>
        <button className="setting-row action" data-nav data-nav-id="exit" onClick={() => window.blades?.quit()}>
          <span className="setting-label">Exit Blades</span>
        </button>
      </div>
      <div className="page-help">
        {helpRow?.help ?? ''}
        {helpRow?.key === 'useSoundPack' && (
          <div className="page-help-sub">{sounds.packSource ? `Loaded: ${sounds.packSource}` : 'No sound pack found — using built-in sounds.'}</div>
        )}
      </div>
      <div className="page-hints">
        <Hint action="left" label="Change" />
        <Hint action="back" label="Back" />
      </div>
    </div>
  );
}
