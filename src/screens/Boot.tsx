import { useEffect } from 'react';
import { sounds } from '../audio/sounds';
import { useInputLayer } from '../input/layers';

/** Original boot sequence: an energy ring sweeps in, then the wordmark. Any button skips. */
export function Boot({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    sounds.play('boot');
    const t = setTimeout(onDone, 3200);
    return () => clearTimeout(t);
  }, [onDone]);
  useInputLayer(() => {
    onDone();
    return true;
  });
  return (
    <div className="boot">
      <div className="boot-ring" />
      <div className="boot-ring r2" />
      <div className="boot-word">BLADES</div>
      <div className="boot-sub">for Linux</div>
    </div>
  );
}
