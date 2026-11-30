import { useEffect, useRef, useState, type ReactNode } from 'react';
import { sounds } from '../audio/sounds';
import { useInputLayer } from '../input/layers';
import { focusFirst, navigate } from '../nav/spatial';
import { updateSettings, useSettings, type Settings } from '../settings';

export interface OptionRow<K extends keyof Settings = keyof Settings> {
  key: K;
  label: string;
  help: string;
  options: { value: Settings[K]; label: string }[];
  meter?: boolean;
}
export interface ActionRow { id: string; label: string; help?: string; onSelect: () => void }

export const onOff = [{ value: true, label: 'On' }, { value: false, label: 'Off' }];

/** Generic controller-friendly settings list: ◀ ▶ (or ✕) changes values, ○ goes back. */
export function SettingsPage(props: {
  title: string;
  rows: OptionRow[];
  actions?: ActionRow[];
  header?: ReactNode;
  extraHelp?: (key: string) => ReactNode;
  onClose: () => void;
}) {
  const settings = useSettings();
  const scope = useRef<HTMLDivElement>(null);
  const [focusedKey, setFocusedKey] = useState<string>();

  useEffect(() => void focusFirst(scope.current), []);

  const step = (row: OptionRow, dir: 1 | -1) => {
    const idx = row.options.findIndex((o) => o.value === settings[row.key]);
    const next = row.options[(idx + dir + row.options.length) % row.options.length];
    updateSettings({ [row.key]: next.value } as Partial<Settings>);
    sounds.play('toggle');
  };

  useInputLayer((action) => {
    if (action === 'guide') return false;
    if (action === 'back') {
      sounds.play('back');
      props.onClose();
      return true;
    }
    const row = props.rows.find((r) => r.key === (document.activeElement as HTMLElement | null)?.dataset.navId);
    if (row && (action === 'left' || action === 'right')) {
      step(row, action === 'right' ? 1 : -1);
      return true;
    }
    if (action === 'up' || action === 'down') {
      if (navigate(action, scope.current) === 'moved') sounds.play('move');
      return true;
    }
    if (action === 'confirm') {
      if (navigate('confirm', scope.current) === 'activated' && !row) sounds.play('select');
      return true;
    }
    return true;
  });

  const help = props.rows.find((r) => r.key === focusedKey)?.help ?? props.actions?.find((a) => a.id === focusedKey)?.help ?? '';

  return (
    <div className="page" ref={scope}>
      <div className="page-title">{props.title}</div>
      {props.header}
      <div className="settings-list" data-scroll>
        {props.rows.map((row) => {
          const opt = row.options.find((o) => o.value === settings[row.key]) ?? row.options[0];
          return (
            <button key={row.key} className="setting-row" data-nav data-nav-id={row.key} onClick={() => step(row, 1)} onFocus={() => setFocusedKey(row.key)}>
              <span className="setting-label">{row.label}</span>
              <span className="setting-value">
                <span className="chev">‹</span>
                {row.meter && (
                  <span className="meter">
                    <span style={{ width: `${(row.options.findIndex((o) => o.value === settings[row.key]) / (row.options.length - 1)) * 100}%` }} />
                  </span>
                )}
                <span>{opt.label}</span>
                <span className="chev">›</span>
              </span>
            </button>
          );
        })}
        {props.actions?.map((a) => (
          <button key={a.id} className="setting-row action" data-nav data-nav-id={a.id} onClick={a.onSelect} onFocus={() => setFocusedKey(a.id)}>
            <span className="setting-label">{a.label}</span>
          </button>
        ))}
      </div>
      <div className="page-help">
        {help}
        {focusedKey && props.extraHelp?.(focusedKey)}
      </div>
    </div>
  );
}
