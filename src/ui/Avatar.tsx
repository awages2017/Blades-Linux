import type { Profile } from '../profile';

/** Steam profile picture, or the name's initial when Steam has none cached. */
export function Avatar({ profile, size = 'small' }: { profile: Profile; size?: 'small' | 'medium' | 'card' | 'big' | 'huge' }) {
  const cls = `avatar ${size}`;
  if (profile.avatar) return <img className={cls} src={profile.avatar} alt="" draggable={false} />;
  return <span className={cls}>{profile.name.trim().charAt(0).toUpperCase() || '?'}</span>;
}
