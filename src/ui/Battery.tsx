import type { PowerLevel } from '../../shared/controller';
import { batteryBars } from '../input/controllers';

export function Battery({ power }: { power: PowerLevel }) {
  const bars = batteryBars(power);
  const wired = power === 'wired';
  return (
    <span className={`battery ${bars <= 1 && !wired ? 'low' : ''}`} title={power ?? 'unknown'}>
      {[0, 1, 2].map((i) => <span key={i} className={wired || i < bars ? 'on' : ''} />)}
      {wired && <em>⚡</em>}
    </span>
  );
}
