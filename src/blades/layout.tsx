import { useState, type ReactNode } from 'react';
import { useProfile } from '../profile';
import { Avatar } from '../ui/Avatar';
import { Icon, type IconName } from '../ui/Icon';

/**
 * The layout every blade shares on the original dashboard: gamer card top-left, a compact menu
 * under it, a big title graphic and the selected item's description on the right, and a pill
 * "tray" bar along the bottom.
 */
export interface MenuEntry {
  id: string;
  icon: IconName;
  label: string;
  value?: string;          // shown on the right of the row, e.g. a count or "Off"
  description: string;     // shown on the right side while the row is selected
  disabled?: boolean;
  onSelect: () => void;
}

export function GamerCard({ stats }: { stats?: string[] }) {
  const profile = useProfile();
  return (
    <div className="gamercard">
      <div className="gamercard-name">{profile.name}</div>
      <div className="gamercard-body">
        <Avatar profile={profile} size="card" />
        <div className="gamercard-lines">
          <span><Icon name="steam" size={22} /> {profile.steam ? profile.steam.accountName : 'Local profile'}</span>
          {stats?.map((s) => <span key={s}>{s}</span>)}
        </div>
      </div>
    </div>
  );
}

export function BladeLayout(props: {
  mark: string;                 // big title graphic on the right
  entries: MenuEntry[];
  stats?: string[];
  tray?: { label: string; onSelect: () => void };
  aside?: ReactNode;            // extra content under the description
}) {
  const [focused, setFocused] = useState(props.entries[0]?.id);
  const current = props.entries.find((e) => e.id === focused) ?? props.entries[0];
  return (
    <div className="bl">
      <div className="bl-left">
        <GamerCard stats={props.stats} />
        <div className="bl-menu" data-scroll>
          {props.entries.map((e, i) => (
            <button
              key={e.id}
              className={`bl-row ${e.disabled ? 'disabled' : ''}`}
              data-nav
              data-nav-id={e.id}
              data-nav-default={i === 0 || undefined}
              onFocus={() => setFocused(e.id)}
              onClick={e.onSelect}
            >
              <Icon name={e.icon} size={30} />
              <span className="bl-label">{e.label}</span>
              {e.value && <span className="bl-value">{e.value}</span>}
            </button>
          ))}
        </div>
      </div>
      <div className="bl-right">
        <div className="bl-mark">{props.mark}</div>
        <div className="bl-desc">
          <div className="bl-desc-title">{current?.label}</div>
          <div className="bl-desc-text">{current?.description}</div>
        </div>
        {props.aside}
      </div>
      {props.tray && (
        <button className="bl-tray" data-nav data-nav-id="tray" onClick={props.tray.onSelect}>
          <span className="bl-tray-knob"><Icon name="play" size={22} /></span>
          <span>{props.tray.label}</span>
        </button>
      )}
    </div>
  );
}
