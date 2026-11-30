import { useCallback, useEffect, useRef, useState } from 'react';
import { sounds } from '../audio/sounds';
import { BLADES, DEFAULT_BLADE } from '../blades/blades';
import type { BladeContext, PageId } from '../blades/types';
import { useInputLayer } from '../input/layers';
import { focusEl, focusFirst, navigate } from '../nav/spatial';
import { Glyph, Hint } from '../ui/Glyph';
import { Icon } from '../ui/Icon';
import { notify } from '../ui/toast';
import { useClock, usePadConnected } from '../ui/useClock';
import { Guide } from './Guide';
import { LauncherSettings } from './LauncherSettings';
import { ControllerSettings } from './ControllerSettings';
import { guideOrigin, useControllers } from '../input/controllers';
import { applyLightbar, resetLightbarCache } from '../input/haptics';
import { useSettings } from '../settings';
import { Battery } from '../ui/Battery';
import { BladePage, PageDefs, PAGE_W } from '../blades/BladePage';
import { BOW, EDGE_X, TAB_DEPTH, type PageShape } from '../blades/pageShape';
import { ThemePicker } from './ThemePicker';
import { GamesLibrary } from './GamesLibrary';
import { useProfile } from '../profile';
import { Avatar } from '../ui/Avatar';
import { useAccent, useCurrentTheme } from '../themes';
import { BLADE_WALLPAPER } from '../../shared/themes';

// Blade stack geometry (stage is 1920×1080). Closed blades before the open one stack on the
// left, the rest stack on the right; the last page's silver body fills the right edge.
const N = BLADES.length;
const LEFT0 = 60;        // silver drum visible on the far left (at the top/bottom of the screen)
const SPINE = 72;        // spacing between stacked page edges
const RIGHT_BODY = 150;  // silver body of the last page on the far right
// The open blade's content sits inside the curve of its own edge and the next page's edge.
const CONTENT_LEFT = EDGE_X + BOW + 46;
const CONTENT_W = 1920 - RIGHT_BODY - (N - 2) * SPINE - 2 * BOW - TAB_DEPTH - 60 - LEFT0;

/** x (stage) of a page's edge at the top of the screen. */
function edgeTop(i: number, active: number) {
  return i <= active ? LEFT0 + i * SPINE : 1920 - RIGHT_BODY - (N - 1 - i) * SPINE;
}
export function bladeX(i: number, active: number) {
  return edgeTop(i, active) - EDGE_X;
}

/** Tab positions, staggered page by page as in the original dashboard. */
export function bladeShape(i: number, active: number): PageShape {
  if (i <= active) {
    const k = active - i; // 0 for the open blade
    return { side: 'left', tabTop: 184 + Math.min(k, 1) * 32 + Math.max(k - 1, 0) * 10, tabBottom: 690 + k * 28 };
  }
  const k = i - active - 1;
  return { side: 'right', tabTop: 238 + k * 12, tabBottom: 716 + k * 40 };
}

export function Dashboard() {
  const [active, setActive] = useState(DEFAULT_BLADE);
  const [page, setPage] = useState<PageId | null>(null);
  const [guide, setGuide] = useState(false);
  const scopes = useRef<(HTMLDivElement | null)[]>([]);
  const memory = useRef<Record<string, string>>({});
  const beforeOverlay = useRef<HTMLElement | null>(null);
  const clock = useClock();
  const browserPad = usePadConnected();
  const pads = useControllers();
  const settings = useSettings();
  const theme = useCurrentTheme();
  const profile = useProfile();
  // Accent colour of each wallpaper (main, games, media, system), used for that blade's colour.
  const accents = [
    useAccent(theme?.wallpapers[0] ?? null),
    useAccent(theme?.wallpapers[1] ?? null),
    useAccent(theme?.wallpapers[2] ?? null),
    useAccent(theme?.wallpapers[3] ?? null),
  ];
  const look = (b: (typeof BLADES)[number]) => {
    const w = BLADE_WALLPAPER[b.id] ?? 0;
    const accent = theme ? accents[w] : null;
    return { wallpaper: theme?.wallpapers[w] ?? null, color: accent?.c ?? b.color, colorDark: accent?.cd ?? b.colorDark };
  };
  const blade = BLADES[active];
  const activeLook = look(blade);

  // Restore focus when the active blade changes or an overlay closes.
  useEffect(() => {
    if (page || guide) return;
    if (beforeOverlay.current && document.contains(beforeOverlay.current)) {
      focusEl(beforeOverlay.current);
      beforeOverlay.current = null;
      return;
    }
    focusFirst(scopes.current[active], memory.current[blade.id]);
  }, [active, page, guide, blade.id]);

  // Lightbar follows the blade (or the chosen colour); re-applied when Blades regains focus.
  useEffect(() => {
    applyLightbar(activeLook.color);
  }, [activeLook.color, settings.lightbar, pads.length]);
  useEffect(() => {
    const onFocus = () => {
      resetLightbarCache();
      applyLightbar(activeLook.color);
    };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [activeLook.color]);

  useEffect(() => {
    document.documentElement.style.setProperty('--blade', activeLook.color);
    document.documentElement.style.setProperty('--blade-dark', activeLook.colorDark);
  }, [activeLook.color, activeLook.colorDark]);

  const activeRef = useRef(active);
  activeRef.current = active;
  const switchBlade = useCallback((delta: number) => {
    const n = activeRef.current + delta;
    if (n < 0 || n >= BLADES.length) {
      sounds.play('inactive');
      return;
    }
    sounds.play('blade');
    activeRef.current = n;
    setActive(n);
  }, []);

  const openOverlay = (fn: () => void) => {
    beforeOverlay.current = document.activeElement as HTMLElement;
    fn();
  };

  const ctx: BladeContext = {
    openPage: (p) => openOverlay(() => setPage(p)),
    comingSoon: (feature, phase) => notify(feature, `Arrives in build phase ${phase}`, '⧗'),
  };

  useInputLayer((action, { repeat }) => {
    switch (action) {
      case 'guide':
        openOverlay(() => setGuide(true));
        return true;
      case 'prevBlade': switchBlade(-1); return true;
      case 'nextBlade': switchBlade(1); return true;
      case 'confirm':
        if (navigate('confirm', scopes.current[active]) === 'activated') sounds.play('select');
        return true;
      case 'back':
        sounds.play('inactive');
        return true;
      case 'up': case 'down': case 'left': case 'right': {
        const r = navigate(action, scopes.current[active]);
        if (r === 'moved') sounds.play('move');
        else if (r === 'edge' && !repeat && (action === 'left' || action === 'right')) switchBlade(action === 'left' ? -1 : 1);
        return true;
      }
    }
    return false;
  }, !page && !guide);

  // Allow the open page to fall through to the guide button.
  useInputLayer((action) => {
    if (action === 'guide') {
      setGuide(true);
      return true;
    }
    return false;
  }, !!page && !guide);

  return (
    <div className="dashboard">
      <PageDefs />
      <div className="blade-stack">
        {BLADES.map((b, i) => {
          const isActive = i === active;
          const { wallpaper, color, colorDark } = look(b);
          return (
            <section
              key={b.id}
              className={`blade ${isActive ? 'active' : i < active ? 'left' : 'right'}`}
              style={{
                transform: `translateX(${bladeX(i, active)}px)`,
                zIndex: isActive ? 100 : i < active ? 10 + i : 200 + i,
                width: PAGE_W,
                ['--c' as string]: color,
                ['--cd' as string]: colorDark,
              }}
              onClick={() => !isActive && setActive(i)}
            >
              <BladePage id={b.id} label={b.title} shape={bladeShape(i, active)} active={isActive} strip={SPINE} />
              <div className="blade-face" style={{ left: CONTENT_LEFT, width: CONTENT_W }}>
                {wallpaper ? (
                  <div className="face-wallpaper" style={{ backgroundImage: isActive ? `url("${wallpaper}")` : undefined }} />
                ) : (
                  <div className="blade-rings" />
                )}
                {isActive && !wallpaper && <div className="face-glow" />}
                {isActive && <div className="face-sweep" />}
                <div className="face-top" />
                <div className="face-foot" />
                <div
                  className={`blade-inner ${isActive && page ? 'covered' : ''}`}
                  ref={(el) => void (scopes.current[i] = el)}
                  inert={!isActive || !!page || guide}
                  onFocus={(e) => {
                    const id = (e.target as HTMLElement).dataset.navId;
                    if (id) memory.current[b.id] = id;
                  }}
                >
                  <header className="blade-head">
                    <h1>{b.heading}</h1>
                    <div className="blade-status">
                      {pads.length > 0 ? (
                        pads.map((p) => (
                          <span key={p.id} className="status-pad" title={p.model}>
                            <Icon name="pad" size={26} />
                            <Battery power={p.power} />
                          </span>
                        ))
                      ) : (
                        <span className={`status-pad ${browserPad ? '' : 'off'}`}><Icon name="pad" size={26} /></span>
                      )}
                      <span className="status-user"><Avatar profile={profile} />{profile.name}</span>
                      <span>{clock}</span>
                    </div>
                  </header>
                  {b.render(ctx)}
                </div>
                {isActive && !page && (
                  <footer className="blade-hints">
                    <div className="hints-left hint-col">
                      {(b.hints ?? [{ action: 'guide' as const, label: 'Guide' }]).map((h) => (
                        <Hint key={h.action} action={h.action} label={h.label} />
                      ))}
                    </div>
                    <div className="hints-right">
                      <span className="hint-stack">
                        <Glyph action="back" size={26} />
                        <Hint action="confirm" label="Select" />
                      </span>
                    </div>
                  </footer>
                )}
              </div>
            </section>
          );
        })}
      </div>

      {/* Sub-pages open full screen in the blade's colour, as on the original. */}
      {page && (
        <div className="fullpage" style={{ ['--c' as string]: activeLook.color, ['--cd' as string]: activeLook.colorDark }}>
          <div className="fullpage-rings" />
          {page === 'launcherSettings' && <LauncherSettings onClose={() => setPage(null)} />}
          {page === 'controllers' && <ControllerSettings onClose={() => setPage(null)} />}
          {page === 'themes' && <ThemePicker onClose={() => setPage(null)} />}
          {page === 'library' && <GamesLibrary onClose={() => setPage(null)} />}
          <footer className="fullpage-hints">
            <span className="hint-stack">
              <Hint action="back" label="Back" />
              <Hint action="confirm" label="Select" />
            </span>
          </footer>
        </div>
      )}

      {guide && (
        <Guide
          onClose={() => {
            setGuide(false);
            // Opened with the PS button over a game: hand the screen back to the game.
            if (guideOrigin.fromBackground) {
              guideOrigin.fromBackground = false;
              void window.blades?.returnToGame();
            }
          }}
          goBlade={(id) => {
            guideOrigin.fromBackground = false;
            beforeOverlay.current = null;
            setPage(null);
            setGuide(false);
            const i = BLADES.findIndex((b) => b.id === id);
            if (i >= 0 && i !== active) {
              sounds.play('blade');
              setActive(i);
            }
          }}
          openSettings={() => {
            guideOrigin.fromBackground = false;
            beforeOverlay.current = null;
            setGuide(false);
            setActive(BLADES.findIndex((b) => b.id === 'system'));
            setPage('launcherSettings');
          }}
          openControllers={() => {
            guideOrigin.fromBackground = false;
            beforeOverlay.current = null;
            setGuide(false);
            setActive(BLADES.findIndex((b) => b.id === 'system'));
            setPage('controllers');
          }}
        />
      )}
    </div>
  );
}
