import { useEffect, useRef } from 'react';
import { sounds } from '../audio/sounds';
import { useInputLayer } from '../input/layers';
import { focusFirst, navigate } from '../nav/spatial';
import { MOCK_GAMES } from '../mock/data';
import { Cover } from '../ui/Cover';
import { Hint } from '../ui/Glyph';
import { useClock, usePadConnected } from '../ui/useClock';
import { notify } from '../ui/toast';
import { batteryLabel, useControllers } from '../input/controllers';
import { useProfile } from '../profile';
import { Avatar } from '../ui/Avatar';

/** Compact overlay opened with the PS button from anywhere. */
export function Guide(props: { onClose: () => void; goBlade: (id: string) => void; openSettings: () => void; openControllers: () => void }) {
  const scope = useRef<HTMLDivElement>(null);
  const clock = useClock();
  const browserPad = usePadConnected();
  const pads = useControllers();
  const profile = useProfile();
  const padText = pads.length
    ? pads.map((p) => `${p.model} · ${batteryLabel(p.power).toLowerCase()}`).join(', ')
    : browserPad ? 'Controller connected' : 'No controller';

  useEffect(() => {
    sounds.play('guideOpen');
    focusFirst(scope.current);
  }, []);

  const close = () => {
    sounds.play('guideClose');
    props.onClose();
  };

  useInputLayer((action) => {
    if (action === 'back' || action === 'guide') {
      close();
      return true;
    }
    const r = navigate(action, scope.current);
    if (r === 'moved') sounds.play('move');
    if (r === 'activated') sounds.play('select');
    return true;
  });

  const item = (id: string, label: string, onClick: () => void) => (
    <button className="guide-item" data-nav data-nav-id={id} onClick={onClick}>{label}</button>
  );

  return (
    <div className="guide-backdrop">
      <div className="guide" ref={scope}>
        <div className="guide-head">
          <Avatar profile={profile} size="medium" />
          <div>
            <div className="guide-name">{profile.name}</div>
            <div className="guide-sub">{clock} · {padText}</div>
          </div>
        </div>
        <div className="guide-section">Recently played</div>
        <div className="guide-recent">
          {MOCK_GAMES.slice(0, 3).map((g) => (
            <button key={g.id} className="guide-game" data-nav data-nav-id={`r${g.id}`} onClick={() => notify('Launching games', 'Arrives in phase 4', '▶')}>
              <Cover title={g.title} />
            </button>
          ))}
        </div>
        <div className="guide-section">Go to</div>
        {item('games', 'Games', () => props.goBlade('games'))}
        {item('store', 'Store', () => props.goBlade('store'))}
        {item('settings', 'Launcher Settings', props.openSettings)}
        {item('controllers', 'Controllers', props.openControllers)}
        {item('power', 'Power Options', () => notify('Power options', 'Arrives in phase 8', '⏻'))}
        {item('exit', 'Exit Blades', () => window.blades?.quit())}
        <div className="guide-hints">
          <Hint action="confirm" label="Select" />
          <Hint action="back" label="Close" />
        </div>
      </div>
    </div>
  );
}
