import { useEffect, useMemo, useRef, useState } from 'react';
import { sounds } from '../audio/sounds';
import { useInputLayer } from '../input/layers';
import { focusEl, focusFirst, navigate } from '../nav/spatial';
import { updateSettings, useSettings } from '../settings';
import { loadThemes, useThemes } from '../themes';
import { notify } from '../ui/toast';
import { Hint } from '../ui/Glyph';

const NO_THEME = '__none__';

/** Grid of every installed theme; ✕ applies one, △ rescans the theme folders. */
export function ThemePicker({ onClose }: { onClose: () => void }) {
  const { theme } = useSettings();
  const { loaded, roots, themes } = useThemes();
  const scope = useRef<HTMLDivElement>(null);
  const [focused, setFocused] = useState<string>(theme ?? NO_THEME);

  useEffect(() => void (loaded ? undefined : loadThemes()), [loaded]);

  // Start on the current theme.
  useEffect(() => {
    const el = scope.current?.querySelector<HTMLElement>(`[data-nav-id="${CSS.escape(theme ?? NO_THEME)}"]`);
    if (!focusEl(el)) focusFirst(scope.current);
  }, [loaded]); // eslint-disable-line react-hooks/exhaustive-deps

  const apply = (id: string | null) => {
    updateSettings({ theme: id });
    sounds.play('select');
    const t = themes.find((x) => x.id === id);
    notify('Theme applied', t ? t.name : 'Blades (no theme)', '◐');
  };

  useInputLayer((action) => {
    if (action === 'guide') return false;
    if (action === 'back') {
      sounds.play('back');
      onClose();
      return true;
    }
    if (action === 'details') {
      sounds.play('toggle');
      void loadThemes().then((s) => notify('Themes rescanned', `${s.themes.length} found`, '◐'));
      return true;
    }
    if (action === 'pageUp' || action === 'pageDown') {
      const box = scope.current?.querySelector<HTMLElement>('[data-scroll]');
      const dir = action === 'pageDown' ? 'down' : 'up';
      for (let i = 0; i < 3; i++) navigate(dir, scope.current);
      if (box) sounds.play('move');
      return true;
    }
    const r = navigate(action, scope.current);
    if (r === 'moved') sounds.play('move');
    return true;
  });

  const current = useMemo(() => themes.find((t) => t.id === focused), [themes, focused]);

  return (
    <div className="page theme-page" ref={scope}>
      <div className="page-title">Themes</div>
      <div className="theme-grid" data-scroll>
        <button className={`theme-tile ${theme === null ? 'current' : ''}`} data-nav data-nav-id={NO_THEME} onFocus={() => setFocused(NO_THEME)} onClick={() => apply(null)}>
          <span className="theme-thumb plain" />
          <span className="theme-name">Blades</span>
          <span className="theme-game">No theme</span>
        </button>
        {themes.map((t) => (
          <button key={t.id} className={`theme-tile ${theme === t.id ? 'current' : ''}`} data-nav data-nav-id={t.id} onFocus={() => setFocused(t.id)} onClick={() => apply(t.id)}>
            <img className="theme-thumb" src={t.thumbnail} alt="" loading="lazy" draggable={false} />
            <span className="theme-name">{t.name}</span>
            <span className="theme-game">{t.game}</span>
          </button>
        ))}
      </div>
      <div className="page-help">
        {!loaded && 'Looking for themes…'}
        {loaded && themes.length === 0 && (
          <>
            No themes found yet. Put theme folders (each with Wallpaper1.png … Wallpaper4.png and Thumbnail.png) in
            <div className="page-help-sub">{roots[0]}</div>
          </>
        )}
        {loaded && themes.length > 0 && (
          <>
            {current ? `${current.name} — ${current.game}` : 'Blades — the plain dashboard, no wallpaper'}
            <div className="page-help-sub">{themes.length} themes installed</div>
          </>
        )}
      </div>
      <div className="page-hints">
        <Hint action="details" label="Rescan" />
        <Hint action="confirm" label="Apply" />
      </div>
    </div>
  );
}
