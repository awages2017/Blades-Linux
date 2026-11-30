import { useEffect, useRef } from 'react';
import { sounds } from '../audio/sounds';
import { useInputLayer } from '../input/layers';
import { focusFirst, navigate } from '../nav/spatial';
import { signIn, useProfiles, type Profile } from '../profile';
import { updateSettings, useSettings } from '../settings';
import { Avatar } from '../ui/Avatar';
import { Glyph, Hint } from '../ui/Glyph';

/** "Who's playing?" — pick a Steam account on this PC. */
export function SignIn({ onDone }: { onDone: () => void }) {
  const { profiles, loaded } = useProfiles();
  const { autoSignIn, lastProfile } = useSettings();
  const scope = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (loaded) focusFirst(scope.current, lastProfile);
  }, [loaded]); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (p: Profile) => {
    sounds.play('signIn');
    signIn(p);
    onDone();
  };

  useInputLayer((action) => {
    if (action === 'back' || action === 'guide') {
      sounds.play('inactive');
      return true;
    }
    if (action === 'confirm') {
      navigate('confirm', scope.current);
      return true;
    }
    if (navigate(action, scope.current) === 'moved') sounds.play('move');
    return true;
  });

  return (
    <div className="signin">
      <div className="signin-panel" ref={scope}>
        <div className="signin-title">Sign In</div>
        <div className="signin-sub">Select a profile</div>
        <div className="signin-list" data-scroll>
          {profiles.map((p) => (
            <button key={p.id} className="signin-row" data-nav data-nav-id={p.id} onClick={() => choose(p)}>
              <Avatar profile={p} size="big" />
              <span className="signin-text">
                <span className="signin-name">{p.name}</span>
                <span className="signin-account">{p.steam ? `Steam · ${p.steam.accountName}` : 'Local profile — Steam not found'}</span>
              </span>
            </button>
          ))}
        </div>
        <button
          className="signin-row option"
          data-nav
          data-nav-id="auto"
          onClick={() => {
            sounds.play('toggle');
            updateSettings({ autoSignIn: !autoSignIn });
          }}
        >
          <span className="signin-check">{autoSignIn ? '✓' : ''}</span>
          <span className="signin-text">
            <span className="signin-opt">Sign in automatically</span>
            <span className="signin-account">Skip this screen next time</span>
          </span>
        </button>
        <div className="signin-hints">
          <Glyph action="back" size={26} />
          <Hint action="confirm" label="Select" />
        </div>
      </div>
    </div>
  );
}
