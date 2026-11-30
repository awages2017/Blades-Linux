import { MOCK_GAMES } from '../mock/data';
import type { BladeContext, BladeDef } from './types';
import { batteryLabel, useControllers } from '../input/controllers';
import { signOut } from '../profile';
import { sounds } from '../audio/sounds';
import { BladeLayout } from './layout';

/**
 * The five blades. Each uses the original dashboard's shared layout (gamer card, compact menu,
 * description of the selected item, tray bar). Lists such as the game library open full screen.
 */

const totalHours = () => MOCK_GAMES.reduce((n, g) => n + g.hours, 0);
const stats = () => [`${totalHours()} hours played`, `${MOCK_GAMES.length} games`];

function StoreBlade({ comingSoon }: BladeContext) {
  const soon = () => comingSoon('Steam Store', 7);
  return (
    <BladeLayout
      mark="STEAM STORE"
      stats={stats()}
      entries={[
        { id: 'featured', icon: 'star', label: 'Featured', description: 'The biggest games and newest highlights on the Steam store.', onSelect: soon },
        { id: 'specials', icon: 'tag', label: 'Specials', description: 'Games on sale right now, with the discount and price.', onSelect: soon },
        { id: 'top', icon: 'trend', label: 'Top Sellers', description: 'What everyone is buying and playing this week.', onSelect: soon },
        { id: 'new', icon: 'sparkle', label: 'New Releases', description: 'Games that just came out.', onSelect: soon },
        { id: 'search', icon: 'search', label: 'Search', description: 'Find any game on Steam with the on-screen keyboard.', onSelect: soon },
        { id: 'full', icon: 'globe', label: 'Full Steam Store', description: 'The complete Steam store website, driven by your controller.', onSelect: soon },
      ]}
    />
  );
}

function SteamBlade({ comingSoon }: BladeContext) {
  return (
    <BladeLayout
      mark="STEAM"
      stats={stats()}
      entries={[
        { id: 'friends', icon: 'user', label: 'Friends', description: "See which of your Steam friends are online and what they're playing.", onSelect: () => comingSoon('Steam friends', 5) },
        { id: 'community', icon: 'globe', label: 'Steam Community', description: 'Activity, groups, guides and the Workshop.', onSelect: () => comingSoon('Steam community', 7) },
        { id: 'bigpicture', icon: 'steam', label: 'Open Steam', description: 'Switch to Steam in Big Picture mode.', onSelect: () => comingSoon('Open Steam', 4) },
        {
          id: 'signout', icon: 'swap', label: 'Sign Out', description: 'Sign out and choose another Steam account.',
          onSelect: () => { sounds.play('back'); signOut(); },
        },
      ]}
    />
  );
}

function GamesBlade({ openPage, comingSoon }: BladeContext) {
  const last = MOCK_GAMES[0];
  return (
    <BladeLayout
      mark="GAMES"
      stats={stats()}
      tray={{ label: `Resume ${last.title}`, onSelect: () => comingSoon('Launching games', 4) }}
      entries={[
        { id: 'library', icon: 'grid', label: 'Games Library', value: String(MOCK_GAMES.length), description: 'Play games installed on this PC: your Steam library and the games you added yourself.', onSelect: () => openPage('library') },
        { id: 'played', icon: 'clock', label: 'Played Games', description: 'Everything you have played, most recent first, with your playtime.', onSelect: () => openPage('library') },
        { id: 'favorites', icon: 'star', label: 'Favorites', description: "The games you've starred.", onSelect: () => comingSoon('Favorites', 4) },
        { id: 'add', icon: 'plus', label: 'Add Game', description: 'Add a Windows .exe (runs with Proton), an AppImage or a Linux game.', onSelect: () => comingSoon('Add Game', 6) },
        { id: 'scan', icon: 'refresh', label: 'Scan Steam Library', description: 'Look for newly installed Steam games.', onSelect: () => comingSoon('Steam library scan', 4) },
      ]}
    />
  );
}

function MediaBlade({ comingSoon }: BladeContext) {
  const soon = () => comingSoon('Apps', 9);
  return (
    <BladeLayout
      mark="MEDIA"
      stats={stats()}
      entries={[
        { id: 'apps', icon: 'apps', label: 'All Apps', description: 'Every app installed on this PC.', onSelect: soon },
        { id: 'pinned', icon: 'pin', label: 'Pinned', description: 'Your favourite apps, one button away.', onSelect: soon },
        { id: 'music', icon: 'speaker', label: 'Music', description: 'Open your music player.', onSelect: soon },
        { id: 'videos', icon: 'monitor', label: 'Videos', description: 'Watch videos, movies and TV.', onSelect: soon },
        { id: 'flatpak', icon: 'box', label: 'Flatpak Apps', description: 'Apps installed from Flathub.', onSelect: soon },
      ]}
    />
  );
}

function SystemBlade({ openPage, comingSoon }: BladeContext) {
  const pads = useControllers();
  const padValue = pads.length ? batteryLabel(pads[0].power).replace('Battery ', '') : undefined;
  return (
    <BladeLayout
      mark="SYSTEM"
      stats={stats()}
      entries={[
        { id: 'launcher', icon: 'gear', label: 'Launcher Settings', description: 'Sounds, button prompts, the boot animation and more.', onSelect: () => openPage('launcherSettings') },
        { id: 'themes', icon: 'sparkle', label: 'Themes', description: 'Choose a dashboard theme and its wallpapers.', onSelect: () => openPage('themes') },
        { id: 'controllers', icon: 'pad', label: 'Controllers', value: padValue, description: 'DualSense lightbar, rumble, battery and the PS button.', onSelect: () => openPage('controllers') },
        { id: 'network', icon: 'wifi', label: 'Network', description: 'Wi-Fi and wired connections.', onSelect: () => comingSoon('Network settings', 8) },
        { id: 'bluetooth', icon: 'bluetooth', label: 'Bluetooth', description: 'Pair controllers and headsets.', onSelect: () => comingSoon('Bluetooth settings', 8) },
        { id: 'audio', icon: 'speaker', label: 'Audio', description: 'Volume and output device.', onSelect: () => comingSoon('Audio settings', 8) },
        { id: 'display', icon: 'monitor', label: 'Display', description: 'Resolution, refresh rate and HDR.', onSelect: () => comingSoon('Display settings', 8) },
        { id: 'power', icon: 'power', label: 'Power', description: 'Sleep, restart or shut down this PC.', onSelect: () => comingSoon('Power options', 8) },
      ]}
    />
  );
}

export const BLADES: BladeDef[] = [
  { id: 'store', title: 'store', heading: 'Steam Store', color: '#e8641c', colorDark: '#7a2a05', render: (c) => <StoreBlade {...c} /> },
  { id: 'steam', title: 'steam', heading: 'Steam', color: '#f4a81c', colorDark: '#8a5204', render: (c) => <SteamBlade {...c} /> },
  { id: 'games', title: 'games', heading: 'Games', color: '#4fbf18', colorDark: '#1d5a04', render: (c) => <GamesBlade {...c} /> },
  { id: 'media', title: 'media', heading: 'Media', color: '#2f86d6', colorDark: '#0b3f78', render: (c) => <MediaBlade {...c} /> },
  { id: 'system', title: 'system', heading: 'System', color: '#8d5ad6', colorDark: '#3b1a6e', render: (c) => <SystemBlade {...c} /> },
];

export const DEFAULT_BLADE = 2;
