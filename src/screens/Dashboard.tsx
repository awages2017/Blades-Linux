import { useCallback, useEffect, useRef, useState } from 'react';
import { sounds } from '../audio/sounds';
import { BLADES, DEFAULT_BLADE } from '../blades/blades';
import type { BladeContext, PageId } from '../blades/types';
import { useInputLayer } from '../input/layers';
import { focusEl, focusFirst, navigate } from '../nav/spatial';
import { Hint } from '../ui/Glyph';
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

// Blade stack geometry (stage is 1920×1080). Spines on the right overlap the open blade
// slightly so they curl over its edge like stacked pages.
const SPINE = 74;
const OVERLAP = 26;
const PANEL_W = 1920 - SPINE * (BLADES.length - 1) + OVERLAP;

export function bladeX(i: number, active: number) {
  return i <= active ? i * SPINE : active * SPINE + PANEL_W - OVERLAP + (i - active - 1) * SPINE;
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
  const blade = BLADES[active];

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
    applyLightbar(blade.color);
  }, [blade.color, settings.lightbar, pads.length]);
  useEffect(() => {
    const onFocus = () => {
      resetLightbarCache();
      applyLightbar(blade.color);
    };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [blade.color]);

  useEffect(() => {
    document.documentElement.style.setProperty('--blade', blade.color);
    document.documentElement.style.setProperty('--blade-dark', blade.colorDark);
  }, [blade]);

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
      <div className="blade-stack">
        {BLADES.map((b, i) => {
          const isActive = i === active;
          return (
            <section
              key={b.id}
              className={`blade ${isActive ? 'active' : i < active ? 'left' : 'right'}`}
              style={{
                transform: `translateX(${bladeX(i, active)}px)`,
                zIndex: isActive ? 100 : i < active ? 10 + i : 200 + i,
                width: PANEL_W,
                ['--c' as string]: b.color,
                ['--cd' as string]: b.colorDark,
              }}
              onClick={() => !isActive && setActive(i)}
            >
              <div className="blade-spine"><span>{b.title}</span></div>
              <div className="blade-face">
                <div className="blade-rings" />
                <div
                  className="blade-inner"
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
                      <span className="status-user"><span className="avatar small">P1</span>Player 1</span>
                      <span>{clock}</span>
                    </div>
                  </header>
                  {b.render(ctx)}
                </div>
                {isActive && !page && (
                  <footer className="blade-hints">
                    <div className="hints-left">
                      <Hint action="guide" label="Guide" />
                    </div>
                    <div className="hints-right">
                      <span className="hint-stack">
                        <Hint action="back" label="Back" />
                        <Hint action="confirm" label="Select" />
                      </span>
                    </div>
                  </footer>
                )}
                {isActive && page === 'launcherSettings' && <LauncherSettings onClose={() => setPage(null)} />}
                {isActive && page === 'controllers' && <ControllerSettings onClose={() => setPage(null)} />}
              </div>
            </section>
          );
        })}
      </div>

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
