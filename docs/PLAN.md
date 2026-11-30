# Blades Linux — Project Plan

A fullscreen, controller-first game launcher for Linux (in the spirit of Playnite),
styled after the Xbox 360 "Blades" dashboard era, with full DualSense support and PS glyphs.

**Target system:** CachyOS · KDE Plasma (Wayland) · native Steam (`~/.local/share/Steam`).
Other distros/desktops and Flatpak Steam are detected too, but KDE/CachyOS is the first-class target.

---

## 1. Tech stack

| Layer | Choice | Why |
|---|---|---|
| Shell | **Electron** (Chromium) | Smooth GPU-accelerated animations, full browser for the Steam web store, works on KDE Wayland and inside gamescope |
| UI | **React + TypeScript + Vite** | Fast iteration on the blades UI (CSS 3D transforms, transitions) |
| Controller | **SDL2 via `@kmamal/sdl`** in the main process | Detects DualSense as `ps5`, lightbar (`setLed`), rumble + trigger rumble, battery level, gyro/accel sensors, background input while a game has focus |
| Fallback input | Keyboard + browser Gamepad API | Works in dev mode / without SDL |
| Data | SQLite (`better-sqlite3`) | Library, playtime, profiles |
| System control | D-Bus (`dbus-next`) + CLI fallbacks | NetworkManager, BlueZ, logind, UPower; `wpctl` (PipeWire), `kscreen-doctor` (KDE display) |
| Packaging | **PKGBUILD** (CachyOS/Arch) + AppImage | Native install on your system; portable build for others |

Paths: config `~/.config/blades-linux/`, data `~/.local/share/blades-linux/`, art cache `~/.cache/blades-linux/`.

---

## 2. Layout — the five blades

Switch blades with **L1 / R1** (or D-pad at the edge). Each blade slides in with a whoosh;
each has its own color, and the **DualSense lightbar changes to match the current blade**.

| Blade | Contents |
|---|---|
| **Store** | Native Steam store browsing: Featured, Specials, Top Sellers, New Releases, Search, game pages (screenshots, description, price). "Buy / Install" hands off to Steam. "Full Store" opens the real store web page with controller cursor + on-screen keyboard |
| **Profile** | Gamer card (picture, name, total playtime, games owned, recently played), linked Steam account, switch/sign out |
| **Games** (default) | Full library: Steam + custom games. Sort (A–Z, recent, playtime, install date), filter (installed, favorites, Steam, custom), search. Game detail page. **Add Game** |
| **Apps / Media** | Installed desktop apps (.desktop + Flatpak) — browser, Discord, Spotify, Kodi, etc. Pin favorites |
| **System** | PC settings (see §7), launcher settings, controllers, power |

**Guide menu (PS button):** compact overlay from anywhere — recent games, profile, volume,
controller battery, settings, power menu, and **Quit Game** when something is running.

**Notifications:** pop-up toasts for controller connected / low battery, game added,
download finished, session playtime.

---

## 3. Sign-in screen (Xbox style)

1. Original boot animation and chime on launch.
2. **"Who's playing?"** profile picker: large profile picture tiles, create new profile.
3. Optional **button-combo passcode** (e.g. ▲ ■ L1 R2), entered with the controller.
4. A profile can be **linked to your Steam account** — reads your Steam name and avatar
   from `config/loginusers.vdf` + avatar cache automatically.
5. Each profile keeps its own favorites, recently played, theme color, sound volume, glyph preference.
6. Option to auto-sign-in the last profile.

---

## 4. Automatic metadata (Steam + SteamGridDB)

Everything is fetched automatically — no manual entry needed.

**Steam games (local, instant, no internet needed):**
- Library folders from `steamapps/libraryfolders.vdf`; each game from `appmanifest_*.acf`
  (name, install dir, size, update/downloading state).
- Playtime + last played from `userdata/<id>/config/localconfig.vdf`.
- Artwork from Steam's local cache `appcache/librarycache/<appid>/` (cover, hero, logo, header).
- Non-Steam shortcuts you already added to Steam (`shortcuts.vdf`) are imported too.
- Proton / Steam Linux Runtime / redistributables are filtered out.

**Steam online (fills in the rest):**
- Store API `appdetails` → description, developer, publisher, release date, genres,
  Metacritic score, screenshots, trailer.
- Steam CDN → any missing cover/hero/logo art.

**Custom games (EXE, AppImage, etc.):**
- Name is matched against **Steam store search** → if found, it gets the same full Steam metadata and art.
- **SteamGridDB** (free API key, entered once in Settings) for cover, hero, logo and icon
  art — especially for games not on Steam. You can browse alternative artwork per game.

> Note on SteamDB: SteamDB doesn't offer a public API (and blocks scraping), so it can't be a
> data source. **SteamGridDB** — the artwork site used by Playnite/Steam ROM Manager — plus
> the official Steam store API covers the same info and art.

Metadata is cached locally and refreshed in the background. You can edit any field
or pick different art from the game's options menu.

---

## 5. Launching games

**Steam games:** `steam steam://rungameid/<appid>`. Running state is detected by watching
`/proc` for Steam's `reaper … AppId=<appid>` process, so playtime is tracked and
**Quit Game** can close it from the guide menu. Uninstalled owned games show an
**Install** button (`steam://install/<appid>`).

**Add Game (controller file browser)** — browse `~`, `/run/media`, `/mnt`, choose:
- `.exe` → runs with **Proton** (auto-detects Steam's Proton and GE-Proton in
  `compatibilitytools.d`; uses `umu-run` if installed, which CachyOS packages) or **Wine**.
  Each game gets its own prefix.
- Linux binary, `.sh`, `.AppImage`, `.desktop` → runs natively.
- Per-game options: runner/Proton version, arguments, environment variables, working dir.

The launcher dims/throttles itself while a game runs and comes back to the foreground on exit.

---

## 6. DualSense — full support throughout

- **PS glyphs everywhere** (✕ ○ □ △, L1/R1/L2/R2, Create, Options, PS, touchpad).
  Auto-switches to Xbox / keyboard glyphs if a different device is used; can be locked to PS.
- **Default mapping:** ✕ select · ○ back · △ details · □ favorite/options · Options menu ·
  PS guide · L1/R1 switch blades · L2/R2 page up/down · left stick/D-pad move · right stick scroll.
- **Lightbar** follows the current blade color; player LED shows profile slot.
- **Rumble:** subtle ticks on navigation (adjustable/off), stronger pulse on launch/notifications.
- **Battery level** in the guide and a low-battery warning.
- Confirm button swap (✕ ↔ ○) option, deadzone and repeat-rate settings.
- **PS button during games — your choice** (Settings → Launcher → "PS button during games"):
  - **Open Blades guide** — Blades comes to the front with its guide (quit game, volume, battery…).
  - **Steam overlay** — Blades ignores the PS button while a game runs, so Steam's overlay opens instead.
  In the launcher itself the PS button always opens the Blades guide.
- Works over USB and Bluetooth. Uses the kernel `hid-playstation` driver / hidraw access
  (CachyOS's `steam` package already ships the needed udev rules).

---

## 7. PC settings (System blade)

All controller-navigable, using KDE/systemd services directly:

| Section | Features |
|---|---|
| Network | Wi-Fi list, connect (with on-screen keyboard), Ethernet status — NetworkManager |
| Bluetooth | Paired devices, **pair a new controller/headset**, connect/disconnect — BlueZ |
| Audio | Master volume, output device (speakers/HDMI/headset), UI sound volume — PipeWire |
| Display | Resolution, refresh rate, scale, HDR toggle — `kscreen-doctor` |
| Controllers | Battery, lightbar color/brightness, rumble test/intensity, button swap, deadzones |
| Power | Sleep, restart, shut down, log out, exit to desktop — logind |
| Storage | Steam library drives and free space |
| About | CPU, GPU, RAM, kernel, CachyOS version |
| Launcher | Theme color, sounds, glyphs, profiles, library sources, rescan, SteamGridDB key, Proton defaults, start on login, fullscreen |
| Escape hatch | "Open KDE System Settings" |

---

## 8. Sounds & theme

- Original UI sound set in the 360-era style: focus tick, select, back, blade whoosh,
  guide open/close, sign-in chime, notification pop, error. (Microsoft's actual sounds
  are copyrighted, so they can't be bundled.)
- **Theme packs:** `~/.config/blades-linux/themes/<name>/` — drop in your own `.wav`/`.ogg`
  files and colors to replace any sound or blade color.
- Animated ambient background per blade; game detail pages use the game's hero art.

---

## 9. Build phases

| # | Phase | Result you can try |
|---|---|---|
| 0 | Project scaffold (Electron + React + TS, build, tests, PKGBUILD stub) | App opens fullscreen |
| 1 | Blades shell: blade carousel, focus/navigation engine, keyboard input, PS glyph set, sound engine + original sounds | Navigate all five (empty) blades |
| 2 | DualSense via SDL: input, lightbar per blade, rumble, battery, guide button | Full controller navigation |
| 3 | Sign-in screen + profiles (Steam-linked name/avatar, passcode) | Boot → pick profile |
| 4 | Steam library + local metadata/art + launching + playtime + game detail page | Your Steam games, playable |
| 5 | Online metadata: Steam store API + SteamGridDB, metadata editor | Rich game pages, auto art |
| 6 | Add Game: controller file browser, Proton/Wine/native runners | Add and play EXEs |
| 7 | Store blade: native store browsing + full web store with controller cursor + on-screen keyboard | Browse the Steam store |
| 8 | System blade: network, Bluetooth, audio, display, power, controllers, about | Control the PC from the couch |
| 9 | Apps/Media blade, notifications, guide-in-game, polish | Feature complete |
| 10 | Packaging: PKGBUILD, AppImage, autostart, optional "console mode" session (gamescope) for SDDM | Install on CachyOS, boot straight into it |

---

## 10. Risks & notes

- **PS button during a game on KDE Wayland:** Wayland limits apps raising themselves over
  other windows. It will work via a KWin script / D-Bus activation; the optional
  gamescope "console mode" session gives the most console-like behaviour.
- **Steam Input** can take over the DualSense when Steam is running; the launcher reads
  input in the background and documents the recommended Steam Input settings.
- **Hardware testing:** the cloud build environment has no controller or Steam install, so
  UI and parsers are tested here (unit tests + screenshots); DualSense and launching
  must be tested on your machine.
- **SteamGridDB** needs a free API key from steamgriddb.com (entered once in Settings).
