import { useEffect, useState } from 'react';
import { batteryBars, batteryLabel, useControllers } from '../input/controllers';
import { rumbleTest } from '../input/haptics';
import { Battery } from '../ui/Battery';
import { onOff, SettingsPage, type OptionRow } from './SettingsPage';

const ROWS: OptionRow[] = [
  {
    key: 'lightbar', label: 'Lightbar', help: 'DualSense lightbar colour. "Match blade" follows the colour of the blade you are on.',
    options: [
      { value: 'blade', label: 'Match blade' }, { value: 'blue', label: 'Blue' }, { value: 'red', label: 'Red' },
      { value: 'green', label: 'Green' }, { value: 'purple', label: 'Purple' }, { value: 'white', label: 'White' },
      { value: 'off', label: 'Off' },
    ],
  },
  {
    key: 'rumbleStrength', label: 'Rumble strength', help: 'How strong controller vibration feels in Blades.', meter: true,
    options: [
      { value: 0, label: 'Off' }, { value: 0.3, label: 'Light' }, { value: 0.6, label: 'Medium' }, { value: 1, label: 'Strong' },
    ],
  },
  { key: 'navRumble', label: 'Navigation rumble', help: 'A light tick as you move between items and switch blades.', options: onOff },
  {
    key: 'swapConfirm', label: 'Confirm button', help: 'Which face button selects.',
    options: [{ value: false, label: '✕ selects, ○ goes back' }, { value: true, label: '○ selects, ✕ goes back' }],
  },
  {
    key: 'psButtonInGame', label: 'PS button during games',
    help: 'Open the Blades guide over your game, or leave the PS button to Steam so it opens the Steam overlay.',
    options: [{ value: 'guide', label: 'Open Blades guide' }, { value: 'steam', label: 'Steam overlay' }],
  },
];

export function ControllerSettings({ onClose }: { onClose: () => void }) {
  const pads = useControllers();
  const [status, setStatus] = useState<string>('');

  useEffect(() => {
    const api = window.blades?.controllers;
    if (!api) return setStatus('Running in a browser — controller service unavailable.');
    void api.status().then((s) =>
      setStatus(s.running ? `Controller service running · SDL ${s.sdlVersion ?? '…'}` : `Controller service not running${s.error ? ` — ${s.error}` : ''}`),
    );
  }, [pads]);

  const header = (
    <div className="pad-list">
      {pads.length === 0 && (
        <div className="pad-card empty">
          No controllers found. Connect a DualSense with USB, or pair it in Bluetooth (hold PS + Create until the light flashes).
        </div>
      )}
      {pads.map((p, i) => (
        <div key={p.id} className="pad-card">
          <div className="pad-num">{i + 1}</div>
          <div>
            <div className="pad-name">{p.model}</div>
            <div className="pad-sub">
              {batteryLabel(p.power)}
              {!p.hasLed && ' · lightbar unavailable'}
              {!p.hasRumble && ' · rumble unavailable'}
            </div>
          </div>
          {batteryBars(p.power) >= 0 || p.power === 'wired' ? <Battery power={p.power} /> : null}
        </div>
      ))}
    </div>
  );

  return (
    <SettingsPage
      title="Controllers"
      header={header}
      rows={ROWS}
      onClose={onClose}
      actions={[{ id: 'test', label: 'Test rumble', help: 'Rumbles the motors and the adaptive triggers.', onSelect: rumbleTest }]}
      extraHelp={() => <div className="page-help-sub">{status}</div>}
    />
  );
}
