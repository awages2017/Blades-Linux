import type { Action } from '../input/actions';
import { useGlyphFamily } from '../input/useDevice';
import { useSettings } from '../settings';

/**
 * Button prompts. PS glyphs are drawn as simple original SVG shapes in the familiar colours.
 */
type PsButton = 'cross' | 'circle' | 'square' | 'triangle' | 'L1' | 'R1' | 'L2' | 'R2' | 'options' | 'create' | 'ps' | 'dpad';

const PS_FOR: Record<Action, PsButton> = {
  confirm: 'cross', back: 'circle', option: 'square', details: 'triangle',
  prevBlade: 'L1', nextBlade: 'R1', pageUp: 'L2', pageDown: 'R2',
  menu: 'options', view: 'create', guide: 'ps',
  up: 'dpad', down: 'dpad', left: 'dpad', right: 'dpad',
};

const XBOX_FOR: Record<Action, string> = {
  confirm: 'A', back: 'B', option: 'X', details: 'Y',
  prevBlade: 'LB', nextBlade: 'RB', pageUp: 'LT', pageDown: 'RT',
  menu: '☰', view: '⧉', guide: '⊗', up: '✚', down: '✚', left: '✚', right: '✚',
};

const KEY_FOR: Record<Action, string> = {
  confirm: 'Enter', back: 'Esc', option: 'R', details: 'F',
  prevBlade: 'Q', nextBlade: 'E', pageUp: 'PgUp', pageDown: 'PgDn',
  menu: 'M', view: 'V', guide: 'G', up: '↑', down: '↓', left: '←', right: '→',
};

const XBOX_COLORS: Record<string, string> = { A: '#5bbf3a', B: '#e2483d', X: '#3a8fe0', Y: '#f0c21d' };

export function Glyph({ action, size = 34 }: { action: Action; size?: number }) {
  const family = useGlyphFamily();
  const { swapConfirm } = useSettings();
  let a = action;
  if (swapConfirm && family !== 'keyboard') {
    if (a === 'confirm') a = 'back';
    else if (a === 'back') a = 'confirm';
  }
  if (family === 'ps') return <PsGlyph button={PS_FOR[a]} size={size} />;
  if (family === 'xbox') {
    const label = XBOX_FOR[a];
    const color = XBOX_COLORS[label];
    return (
      <span className="glyph glyph-pill" style={{ height: size, minWidth: size, fontSize: size * 0.48, color: color ?? '#fff', borderRadius: color ? size : size * 0.3 }}>
        {label}
      </span>
    );
  }
  return <span className="glyph glyph-key" style={{ height: size, minWidth: size, fontSize: size * 0.4 }}>{KEY_FOR[a]}</span>;
}

export function PsGlyph({ button, size = 34 }: { button: PsButton; size?: number }) {
  const face = (children: React.ReactNode) => (
    <svg className="glyph" width={size} height={size} viewBox="0 0 40 40" aria-label={button}>
      <circle cx="20" cy="20" r="19" fill="#15181e" stroke="rgba(255,255,255,.28)" strokeWidth="1.5" />
      {children}
    </svg>
  );
  const pill = (label: React.ReactNode, w = 54) => (
    <svg className="glyph" width={(size * w) / 40} height={size} viewBox={`0 0 ${w} 40`} aria-label={button}>
      <rect x="1" y="5" width={w - 2} height="30" rx="9" fill="#15181e" stroke="rgba(255,255,255,.28)" strokeWidth="1.5" />
      {label}
    </svg>
  );
  const text = (t: string, w: number) => (
    <text x={w / 2} y="25.5" textAnchor="middle" fill="#fff" fontSize="17" fontWeight="800" fontFamily="inherit">{t}</text>
  );
  switch (button) {
    case 'cross':
      return face(<path d="M12.5 12.5 L27.5 27.5 M27.5 12.5 L12.5 27.5" stroke="#8fb4f5" strokeWidth="3.4" strokeLinecap="round" />);
    case 'circle':
      return face(<circle cx="20" cy="20" r="8.6" fill="none" stroke="#ff6b78" strokeWidth="3.2" />);
    case 'square':
      return face(<rect x="12.2" y="12.2" width="15.6" height="15.6" rx="1" fill="none" stroke="#e79be0" strokeWidth="3.1" />);
    case 'triangle':
      return face(<path d="M20 10.8 L29.2 26.6 L10.8 26.6 Z" fill="none" stroke="#4fd6b4" strokeWidth="3" strokeLinejoin="round" />);
    case 'L1': case 'R1': case 'L2': case 'R2':
      return pill(text(button, 54));
    case 'options':
      return pill(<g stroke="#fff" strokeWidth="2.6" strokeLinecap="round"><path d="M18 14h18M18 20h18M18 26h18" /></g>);
    case 'create':
      return pill(<g stroke="#fff" strokeWidth="2.6" strokeLinecap="round"><path d="M27 12v6M20 24l5-3M34 24l-5-3" /><circle cx="27" cy="21" r="1.6" fill="#fff" /></g>);
    case 'ps':
      return face(<text x="20" y="25" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="800" fontStyle="italic">PS</text>);
    case 'dpad':
      return face(<path d="M17 9h6v8h8v6h-8v8h-6v-8H9v-6h8z" fill="#d9dee6" />);
  }
}

export function Hint({ action, label }: { action: Action; label: string }) {
  return (
    <span className="hint">
      <Glyph action={action} size={30} />
      <span>{label}</span>
    </span>
  );
}
