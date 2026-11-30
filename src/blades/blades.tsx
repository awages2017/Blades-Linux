import { Cover } from '../ui/Cover';
import { MOCK_APPS, MOCK_DEALS, MOCK_GAMES } from '../mock/data';
import type { BladeContext, BladeDef } from './types';
import { batteryLabel, useControllers } from '../input/controllers';

function ControllerSummary() {
  const pads = useControllers();
  if (!pads.length) return <>None connected</>;
  return <>{pads.map((p) => `${p.model} (${batteryLabel(p.power).toLowerCase()})`).join(', ')}</>;
}

function MenuItem({ id, label, sub, onClick, isDefault }: { id: string; label: string; sub?: string; onClick?: () => void; isDefault?: boolean }) {
  return (
    <button className="menu-item" data-nav data-nav-id={id} data-nav-default={isDefault || undefined} onClick={onClick}>
      <span className="menu-label">{label}</span>
      {sub && <span className="menu-sub">{sub}</span>}
    </button>
  );
}

function Tile({ id, title, caption, wide, onClick, children }: { id: string; title: string; caption?: string; wide?: boolean; onClick?: () => void; children?: React.ReactNode }) {
  return (
    <button className={`tile ${wide ? 'tile-wide' : ''}`} data-nav data-nav-id={id} onClick={onClick}>
      <Cover title={title} wide={wide} />
      {children}
      {caption && <span className="tile-caption">{caption}</span>}
    </button>
  );
}

function GamesBlade({ comingSoon }: BladeContext) {
  const [last, ...recent] = MOCK_GAMES;
  return (
    <div className="blade-body">
      <div className="blade-menu">
        <MenuItem id="mygames" label="My Games" sub={`${MOCK_GAMES.length} games`} isDefault onClick={() => comingSoon('Game library', 4)} />
        <MenuItem id="recent" label="Recently Played" onClick={() => comingSoon('Recently played', 4)} />
        <MenuItem id="favorites" label="Favorites" onClick={() => comingSoon('Favorites', 4)} />
        <MenuItem id="add" label="Add Game" sub="EXE, AppImage, script" onClick={() => comingSoon('Add Game', 6)} />
        <MenuItem id="rescan" label="Scan Steam Library" onClick={() => comingSoon('Steam library scan', 4)} />
      </div>
      <div className="blade-content">
        <Tile id="hero" title={last.title} wide onClick={() => comingSoon('Launching games', 4)}>
          <div className="tile-hero-info">
            <span className="tag">Continue playing</span>
            <span className="hero-title">{last.title}</span>
            <span className="hero-meta">{last.hours} hours · Last played {last.lastPlayed.toLowerCase()}</span>
          </div>
        </Tile>
        <div className="tile-row">
          {recent.slice(0, 4).map((g) => (
            <Tile key={g.id} id={`g${g.id}`} title={g.title} caption={g.title} onClick={() => comingSoon('Game details', 4)} />
          ))}
        </div>
      </div>
    </div>
  );
}

function StoreBlade({ comingSoon }: BladeContext) {
  return (
    <div className="blade-body">
      <div className="blade-menu">
        <MenuItem id="featured" label="Featured" isDefault onClick={() => comingSoon('Store', 7)} />
        <MenuItem id="specials" label="Specials" onClick={() => comingSoon('Store', 7)} />
        <MenuItem id="top" label="Top Sellers" onClick={() => comingSoon('Store', 7)} />
        <MenuItem id="new" label="New Releases" onClick={() => comingSoon('Store', 7)} />
        <MenuItem id="search" label="Search" onClick={() => comingSoon('Store search', 7)} />
        <MenuItem id="full" label="Full Steam Store" sub="Web view" onClick={() => comingSoon('Full store', 7)} />
      </div>
      <div className="blade-content">
        <Tile id="feat" title="Iron Harbor" wide onClick={() => comingSoon('Store pages', 7)}>
          <div className="tile-hero-info">
            <span className="tag">Featured deal</span>
            <span className="hero-title">Iron Harbor</span>
            <span className="hero-meta">Weekend deal · ends Monday</span>
          </div>
        </Tile>
        <div className="tile-row">
          {MOCK_DEALS.map((d, i) => (
            <Tile key={d.title} id={`deal${i}`} title={d.title} wide onClick={() => comingSoon('Store pages', 7)}>
              <span className="deal-info"><span className="deal-title">{d.title}</span><span className="price"><b>{d.off}</b> <s>{d.was}</s> {d.price}</span></span>
            </Tile>
          ))}
        </div>
      </div>
    </div>
  );
}

function ProfileBlade({ comingSoon }: BladeContext) {
  return (
    <div className="blade-body">
      <div className="blade-menu">
        <MenuItem id="card" label="Gamer Card" isDefault onClick={() => comingSoon('Gamer card', 3)} />
        <MenuItem id="switch" label="Switch Profile" onClick={() => comingSoon('Profiles', 3)} />
        <MenuItem id="link" label="Link Steam Account" onClick={() => comingSoon('Steam account link', 3)} />
        <MenuItem id="passcode" label="Passcode" onClick={() => comingSoon('Passcode', 3)} />
        <MenuItem id="signout" label="Sign Out" onClick={() => comingSoon('Sign out', 3)} />
      </div>
      <div className="blade-content">
        <div className="gamer-card">
          <div className="avatar big">P1</div>
          <div>
            <div className="gc-name">Player 1</div>
            <div className="gc-sub">Steam account not linked</div>
            <div className="gc-stats">
              <div><b>{MOCK_GAMES.length}</b><span>Games</span></div>
              <div><b>{MOCK_GAMES.reduce((n, g) => n + g.hours, 0)}</b><span>Hours played</span></div>
              <div><b>2</b><span>Custom games</span></div>
            </div>
          </div>
        </div>
        <div className="section-title">Recently played</div>
        <div className="tile-row">
          {MOCK_GAMES.slice(0, 4).map((g) => (
            <Tile key={g.id} id={`pg${g.id}`} title={g.title} caption={`${g.hours} h`} onClick={() => comingSoon('Game details', 4)} />
          ))}
        </div>
      </div>
    </div>
  );
}

function MediaBlade({ comingSoon }: BladeContext) {
  return (
    <div className="blade-body">
      <div className="blade-menu">
        <MenuItem id="apps" label="All Apps" isDefault onClick={() => comingSoon('Apps', 9)} />
        <MenuItem id="pinned" label="Pinned" onClick={() => comingSoon('Pinned apps', 9)} />
        <MenuItem id="flatpak" label="Flatpak Apps" onClick={() => comingSoon('Flatpak apps', 9)} />
      </div>
      <div className="blade-content">
        <div className="app-grid">
          {MOCK_APPS.map((a, i) => (
            <button key={a} className="app-tile" data-nav data-nav-id={`app${i}`} onClick={() => comingSoon('Launching apps', 9)}>
              <span className="app-icon">{a[0]}</span>
              <span>{a}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function SystemBlade({ openPage, comingSoon }: BladeContext) {
  return (
    <div className="blade-body">
      <div className="blade-menu scroll" data-scroll>
        <MenuItem id="launcher" label="Launcher Settings" sub="Sounds, glyphs, PS button" isDefault onClick={() => openPage('launcherSettings')} />
        <MenuItem id="controllers" label="Controllers" sub="DualSense, lightbar, rumble" onClick={() => openPage('controllers')} />
        <MenuItem id="network" label="Network" onClick={() => comingSoon('Network settings', 8)} />
        <MenuItem id="bluetooth" label="Bluetooth" onClick={() => comingSoon('Bluetooth settings', 8)} />
        <MenuItem id="audio" label="Audio" onClick={() => comingSoon('Audio settings', 8)} />
        <MenuItem id="display" label="Display" onClick={() => comingSoon('Display settings', 8)} />
        <MenuItem id="power" label="Power" onClick={() => comingSoon('Power options', 8)} />
        <MenuItem id="about" label="About" onClick={() => comingSoon('System info', 8)} />
      </div>
      <div className="blade-content">
        <div className="info-panel">
          <div className="section-title">This PC</div>
          <dl>
            <dt>OS</dt><dd>CachyOS · KDE Plasma</dd>
            <dt>Steam</dt><dd>Detected in phase 4</dd>
            <dt>Controller</dt><dd><ControllerSummary /></dd>
            <dt>Launcher</dt><dd>Blades 0.1.0</dd>
          </dl>
        </div>
      </div>
    </div>
  );
}

export const BLADES: BladeDef[] = [
  { id: 'store', title: 'Store', color: '#f08a24', colorDark: '#8a3f05', render: (c) => <StoreBlade {...c} /> },
  { id: 'profile', title: 'Profile', color: '#62b82a', colorDark: '#2d5c0f', render: (c) => <ProfileBlade {...c} /> },
  { id: 'games', title: 'Games', color: '#2b8fd8', colorDark: '#0f4675', render: (c) => <GamesBlade {...c} /> },
  { id: 'media', title: 'Media', color: '#c1409f', colorDark: '#5e1449', render: (c) => <MediaBlade {...c} /> },
  { id: 'system', title: 'System', color: '#7f8d9c', colorDark: '#38424d', render: (c) => <SystemBlade {...c} /> },
];

export const DEFAULT_BLADE = 2;
