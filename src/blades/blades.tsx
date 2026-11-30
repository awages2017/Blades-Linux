import { Cover } from '../ui/Cover';
import { Icon, type IconName } from '../ui/Icon';
import { MOCK_APPS, MOCK_DEALS, MOCK_GAMES } from '../mock/data';
import type { BladeContext, BladeDef } from './types';
import { batteryLabel, useControllers } from '../input/controllers';
import { useState, type ReactNode } from 'react';
import { signOut, useProfile } from '../profile';
import { Avatar } from '../ui/Avatar';
import { sounds } from '../audio/sounds';

function ControllerSummary() {
  const pads = useControllers();
  if (!pads.length) return <>None connected</>;
  return <>{pads.map((p) => `${p.model} (${batteryLabel(p.power).toLowerCase()})`).join(', ')}</>;
}

/** A list row in the 360 style: thumbnail + two lines of text. */
function Row(props: { id: string; icon?: IconName; thumb?: ReactNode; label: string; sub?: string; badge?: string; onClick?: () => void; isDefault?: boolean }) {
  return (
    <button className="row" data-nav data-nav-id={props.id} data-nav-default={props.isDefault || undefined} onClick={props.onClick}>
      <span className="row-thumb">{props.thumb ?? (props.icon && <Icon name={props.icon} size={34} />)}</span>
      <span className="row-text">
        <span className="row-label">{props.label}</span>
        {props.sub && <span className="row-sub">{props.sub}</span>}
      </span>
      {props.badge && <span className="row-badge">{props.badge}</span>}
    </button>
  );
}

function Box({ title, children, className = '' }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <div className={`box ${className}`}>
      {title && <div className="box-title">{title}</div>}
      <div className="box-body">{children}</div>
    </div>
  );
}

function Tile({ id, title, caption, wide, onClick, children }: { id: string; title: string; caption?: string; wide?: boolean; onClick?: () => void; children?: ReactNode }) {
  return (
    <button className={`tile ${wide ? 'tile-wide' : ''}`} data-nav data-nav-id={id} onClick={onClick}>
      <Cover title={title} wide={wide} />
      {children}
      {caption && <span className="tile-caption">{caption}</span>}
    </button>
  );
}

/**
 * "Select a Game": a game list with thumbnails on the left, the highlighted game's picture and
 * description on the right — laid out like the original Games blade.
 */
function GamesBlade({ comingSoon }: BladeContext) {
  const [focused, setFocused] = useState(MOCK_GAMES[0].id);
  const game = MOCK_GAMES.find((g) => g.id === focused) ?? MOCK_GAMES[0];
  return (
    <div className="blade-body games-body">
      <div className="game-list" data-scroll>
        {MOCK_GAMES.map((g, i) => (
          <button
            key={g.id}
            className="game-row"
            data-nav
            data-nav-id={`game-${g.id}`}
            data-nav-default={i === 0 || undefined}
            onFocus={() => setFocused(g.id)}
            onClick={() => comingSoon('Launching games', 4)}
          >
            <span className="game-thumb"><Cover title={g.title} wide /></span>
            <span className="row-text">
              <span className="row-label">{g.title}</span>
              <span className="row-sub">{g.developer}</span>
            </span>
            <span className="game-badge">{g.source === 'steam' ? 'STEAM' : 'PC'}</span>
          </button>
        ))}
        <div className="game-list-more">▾</div>
      </div>
      <div className="side game-side">
        <div className="game-preview"><Cover title={game.title} wide /></div>
        <p className="game-desc">{game.description}</p>
        <div className="game-meta">
          <div className="game-stat">
            <span>{game.hours} hours played</span>
            <span>Last played {game.lastPlayed.toLowerCase()}</span>
          </div>
          <div className="box game-extra">
            <div className="box-title">Options</div>
            <div className="box-body game-extra-icons"><Icon name="star" size={30} /><Icon name="info" size={30} /></div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StoreBlade({ comingSoon }: BladeContext) {
  return (
    <div className="blade-body">
      <div className="list">
        <Row id="featured" icon="star" label="Featured" sub="Highlights from the Steam store" isDefault onClick={() => comingSoon('Store', 7)} />
        <Row id="specials" icon="tag" label="Specials" sub="Games on sale" onClick={() => comingSoon('Store', 7)} />
        <Row id="top" icon="trend" label="Top Sellers" sub="What everyone is playing" onClick={() => comingSoon('Store', 7)} />
        <Row id="new" icon="sparkle" label="New Releases" sub="Just out" onClick={() => comingSoon('Store', 7)} />
        <Row id="search" icon="search" label="Search" sub="Find any game" onClick={() => comingSoon('Store search', 7)} />
        <Row id="full" icon="globe" label="Full Steam Store" sub="Web view with controller cursor" onClick={() => comingSoon('Full store', 7)} />
      </div>
      <div className="side">
        <Tile id="feat" title="Iron Harbor" wide onClick={() => comingSoon('Store pages', 7)}>
          <div className="tile-hero-info">
            <span className="tag">Featured deal</span>
            <span className="hero-title">Iron Harbor</span>
          </div>
        </Tile>
        <Box title="Specials">
          <div className="deal-list">
            {MOCK_DEALS.map((d, i) => (
              <button key={d.title} className="deal" data-nav data-nav-id={`deal${i}`} onClick={() => comingSoon('Store pages', 7)}>
                <span className="deal-thumb"><Cover title={d.title} wide /></span>
                <span className="deal-title">{d.title}</span>
                <span className="deal-off">{d.off}</span>
                <span className="deal-price"><s>{d.was}</s> {d.price}</span>
              </button>
            ))}
          </div>
        </Box>
      </div>
    </div>
  );
}

/** The Steam blade: your profile, Steam community and account (the old "online service" blade). */
function SteamBlade({ comingSoon }: BladeContext) {
  const profile = useProfile();
  return (
    <div className="blade-body">
      <div className="list">
        <Box title="Signed In" className="card-box">
          <div className="gamer-card">
            <Avatar profile={profile} size="huge" />
            <div>
              <div className="gc-name">{profile.name}</div>
              {profile.steam && <div className="gc-line"><Icon name="steam" size={22} /> {profile.steam.accountName}</div>}
              <div className="gc-line"><Icon name="clock" size={22} /> {MOCK_GAMES.reduce((n, g) => n + g.hours, 0)} hours played</div>
              <div className="gc-line"><Icon name="grid" size={22} /> {MOCK_GAMES.length} games</div>
            </div>
          </div>
        </Box>
        <Row id="friends" icon="user" label="Friends" sub="Who's online on Steam" isDefault onClick={() => comingSoon('Steam friends', 5)} />
        <Row id="signout" icon="swap" label="Sign Out" sub="Switch to another Steam account" onClick={() => { sounds.play('back'); signOut(); }} />
      </div>
      <div className="side">
        <Box title="Recently Played">
          <div className="tile-row">
            {MOCK_GAMES.slice(0, 4).map((g) => (
              <Tile key={g.id} id={`pg${g.id}`} title={g.title} caption={`${g.hours} h`} onClick={() => comingSoon('Game details', 4)} />
            ))}
          </div>
        </Box>
        <Row id="openSteam" icon="steam" label="Open Steam" sub="Big Picture mode" onClick={() => comingSoon('Open Steam', 4)} />
        <Row id="community" icon="globe" label="Steam Community" sub="Activity, groups and workshop" onClick={() => comingSoon('Steam community', 7)} />
      </div>
    </div>
  );
}

function MediaBlade({ comingSoon }: BladeContext) {
  return (
    <div className="blade-body">
      <div className="list">
        <Row id="apps" icon="apps" label="All Apps" sub="Everything installed on this PC" isDefault onClick={() => comingSoon('Apps', 9)} />
        <Row id="pinned" icon="pin" label="Pinned" sub="Your favourite apps" onClick={() => comingSoon('Pinned apps', 9)} />
        <Row id="flatpak" icon="box" label="Flatpak Apps" sub="From Flathub" onClick={() => comingSoon('Flatpak apps', 9)} />
      </div>
      <div className="side">
        <Box title="Apps">
          <div className="app-grid">
            {MOCK_APPS.map((a, i) => (
              <button key={a} className="app-tile" data-nav data-nav-id={`app${i}`} onClick={() => comingSoon('Launching apps', 9)}>
                <span className="app-icon">{a[0]}</span>
                <span>{a}</span>
              </button>
            ))}
          </div>
        </Box>
      </div>
    </div>
  );
}

function SystemBlade({ openPage, comingSoon }: BladeContext) {
  return (
    <div className="blade-body">
      <div className="list" data-scroll>
        <Row id="launcher" icon="gear" label="Launcher Settings" sub="Sounds, prompts, boot animation" isDefault onClick={() => openPage('launcherSettings')} />
        <Row id="themes" icon="sparkle" label="Themes" sub="Dashboard wallpapers" onClick={() => openPage('themes')} />
        <Row id="controllers" icon="pad" label="Controllers" sub="DualSense, lightbar, rumble" onClick={() => openPage('controllers')} />
        <Row id="network" icon="wifi" label="Network" sub="Wi-Fi and wired" onClick={() => comingSoon('Network settings', 8)} />
        <Row id="bluetooth" icon="bluetooth" label="Bluetooth" sub="Pair controllers and headsets" onClick={() => comingSoon('Bluetooth settings', 8)} />
        <Row id="audio" icon="speaker" label="Audio" sub="Volume and output device" onClick={() => comingSoon('Audio settings', 8)} />
        <Row id="display" icon="monitor" label="Display" sub="Resolution, refresh rate, HDR" onClick={() => comingSoon('Display settings', 8)} />
        <Row id="power" icon="power" label="Power" sub="Sleep, restart, shut down" onClick={() => comingSoon('Power options', 8)} />
        <Row id="about" icon="info" label="About" sub="This PC" onClick={() => comingSoon('System info', 8)} />
      </div>
      <div className="side">
        <Box title="This PC">
          <dl className="info">
            <dt>System</dt><dd>CachyOS · KDE Plasma</dd>
            <dt>Steam</dt><dd>Detected in phase 4</dd>
            <dt>Controller</dt><dd><ControllerSummary /></dd>
            <dt>Launcher</dt><dd>Blades 0.1.0</dd>
          </dl>
        </Box>
      </div>
    </div>
  );
}

export const BLADES: BladeDef[] = [
  { id: 'store', title: 'store', heading: 'Steam Store', color: '#1aa3c4', colorDark: '#075468', render: (c) => <StoreBlade {...c} /> },
  { id: 'steam', title: 'steam', heading: 'Steam', color: '#f39a1c', colorDark: '#8a4a04', render: (c) => <SteamBlade {...c} /> },
  { id: 'games', title: 'games', heading: 'Select a Game', color: '#5cbf1c', colorDark: '#1f5c05', render: (c) => <GamesBlade {...c} />, hints: [{ action: 'details', label: 'Search' }, { action: 'option', label: 'Add Game' }] },
  { id: 'media', title: 'media', heading: 'Media', color: '#d8384a', colorDark: '#6a0d1a', render: (c) => <MediaBlade {...c} /> },
  { id: 'system', title: 'system', heading: 'System', color: '#3f8ae0', colorDark: '#0e3a75', render: (c) => <SystemBlade {...c} /> },
];

export const DEFAULT_BLADE = 2;
