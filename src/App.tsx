import { useCallback, useEffect, useState } from 'react';
import { input } from './input/InputManager';
import { sounds } from './audio/sounds';
import { startControllerBridge } from './input/controllers';
import { hapticFor } from './input/haptics';
import { Boot } from './screens/Boot';
import { Dashboard } from './screens/Dashboard';
import { getSettings } from './settings';
import { loadThemes } from './themes';
import { autoSignInProfile, loadProfiles, signIn, useProfiles } from './profile';
import { SignIn } from './screens/SignIn';
import { ToastHost } from './ui/toast';

/** Scales the fixed 1920×1080 stage to fit any window, letterboxing as needed. */
function useStageScale() {
  const calc = () => Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
  const [scale, setScale] = useState(calc);
  useEffect(() => {
    const on = () => setScale(calc());
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return scale;
}

export function App() {
  const scale = useStageScale();
  const [booting, setBooting] = useState(() => getSettings().showBoot && !location.hash.includes('noboot'));
  const endBoot = useCallback(() => setBooting(false), []);
  const { loaded, current } = useProfiles();

  // Automatic sign-in once the boot animation is done and profiles are known.
  useEffect(() => {
    if (booting || !loaded || current) return;
    const auto = autoSignInProfile();
    if (auto) {
      sounds.play('signIn');
      signIn(auto);
    }
  }, [booting, loaded, current]);

  useEffect(() => {
    input.start();
    void sounds.loadPack();
    void loadThemes();
    void loadProfiles();
    sounds.onPlay = hapticFor;
    const stopBridge = startControllerBridge();
    return () => {
      stopBridge();
      input.stop();
    };
  }, []);

  return (
    <div className="viewport">
      <div className="stage" style={{ transform: `translate(-50%, -50%) scale(${scale})` }}>
        <div className="bg">
          <div className="orb o1" />
          <div className="orb o2" />
          <div className="bg-lines" />
        </div>
        {booting ? <Boot onDone={endBoot} /> : current ? <Dashboard /> : loaded && !autoSignInProfile() ? <SignIn onDone={() => undefined} /> : null}
        <ToastHost />
      </div>
    </div>
  );
}
