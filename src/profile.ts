import { useSyncExternalStore } from 'react';
import type { SteamUser } from '../shared/profiles';
import { getSettings, updateSettings } from './settings';

/** A Blades profile is a Steam account on this PC (or a local player when Steam isn't set up). */
export interface Profile {
  id: string;
  name: string;
  avatar: string | null;
  steam: SteamUser | null;
}

const LOCAL: Profile = { id: 'local', name: 'Player 1', avatar: null, steam: null };

interface State { loaded: boolean; profiles: Profile[]; current: Profile | null }
let state: State = { loaded: false, profiles: [], current: null };
const subs = new Set<() => void>();
const set = (patch: Partial<State>) => {
  state = { ...state, ...patch };
  subs.forEach((f) => f());
};

export async function loadProfiles(): Promise<Profile[]> {
  let users: SteamUser[] = [];
  try {
    users = (await window.blades?.steamUsers()) ?? [];
  } catch {
    users = [];
  }
  const profiles = users.length
    ? users.map((u) => ({ id: u.steamId, name: u.personaName, avatar: u.avatar, steam: u }))
    : [LOCAL];
  set({ loaded: true, profiles });
  return profiles;
}

/** Profile to sign in without asking, if automatic sign-in is on and it still exists. */
export function autoSignInProfile(): Profile | null {
  const s = getSettings();
  if (!s.autoSignIn || !s.lastProfile) return null;
  return state.profiles.find((p) => p.id === s.lastProfile) ?? null;
}

export function signIn(p: Profile) {
  updateSettings({ lastProfile: p.id });
  set({ current: p });
}

export function signOut() {
  set({ current: null });
}

export function useProfiles(): State {
  return useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => state);
}

export function useProfile(): Profile {
  return useProfiles().current ?? LOCAL;
}
