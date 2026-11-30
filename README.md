# Blades for Linux

A fullscreen, controller-first game launcher for Linux in the style of the Xbox 360 "Blades"
dashboard — with full DualSense support and PlayStation button prompts.

See [docs/PLAN.md](docs/PLAN.md) for the full roadmap.

## Status

**Phases 0–2 done:** blades shell, navigation, sounds + sound packs, PS glyphs, guide overlay,
launcher settings, and full DualSense support (SDL): lightbar, rumble, battery, PS button over games.
Games/store content is placeholder until phases 4–7.

## Run it (CachyOS / Arch)

```bash
sudo pacman -S --needed nodejs npm git
git clone <this repo> && cd Blades-Linux
npm install
npm run build
npm start                 # fullscreen
npm start -- --windowed   # windowed, for testing
```

Development with hot reload: `npm run dev`. UI only, in a browser: `npm run dev:web`
(add `#noboot` to the URL to skip the boot animation).

## Controls

| Action | DualSense | Keyboard |
|---|---|---|
| Move | D-pad / left stick | Arrows / WASD |
| Select | ✕ | Enter |
| Back | ○ | Esc |
| Switch blade | L1 / R1 (or push past the edge) | Q / E |
| Guide | PS | G |
| Change a setting | ◀ ▶ | ← → |

## DualSense

Controllers are read with SDL 2 in a small background process (bundled — nothing extra to install).

- **Lightbar** matches the current blade, or a fixed colour/off (System → Controllers).
- **Rumble** ticks while navigating, adjustable strength; *Test rumble* also buzzes the adaptive triggers.
- **Battery** shows in the top bar, the guide and System → Controllers, with a low-battery warning.
- **PS button during a game** — choose in System → Controllers:
  - *Open Blades guide*: Blades comes to the front with the guide; closing it returns to the game.
  - *Steam overlay*: Blades ignores the PS button while a game is focused, so Steam's overlay opens.
- While a game is focused, Blades ignores every other button so it never moves behind your game.
- Steam Input's virtual controllers are skipped so presses don't register twice.

**Permissions:** the lightbar and rumble need access to `/dev/hidraw*`. CachyOS/Arch's `steam` package
installs the udev rules for this. If the Controllers page says "lightbar unavailable", install
`steam-devices` (or the `steam` package) and replug the controller.

**KDE Plasma:** raising Blades over a fullscreen game uses a one-shot KWin script over D-Bus,
because Wayland doesn't let apps grab focus on their own.

## Themes

Blades reads dashboard themes in the layout used by the
[Xbox 360 Themes Archive](https://archive.org/details/Xbox_360_Themes_Archivev.1): one folder per theme
containing `Wallpaper1.png` (main — Store and Steam blades), `Wallpaper2.png` (Games),
`Wallpaper3.png` (Media), `Wallpaper4.png` (System) and `Thumbnail.png`. Other files in the folder are ignored.

Blades looks for theme folders (searching sub-folders too) in:

- `~/.config/blades-linux/themes/`
- `~/.local/share/blades-linux/themes/`
- `~/Downloads/Xbox 360 Themes/` (the archive's folder, if you downloaded all of it)

Pick one in **System → Themes** (✕ applies, △ rescans after adding more). The blade colours and the
DualSense lightbar take on each wallpaper's colour. Theme images are not included with Blades.

## Sounds

Built-in sounds are synthesized in [`src/audio/sounds.ts`](src/audio/sounds.ts) (original, no samples).

### Sound packs

Blades loads audio files from the first of these folders that has any:

1. `~/.config/blades-linux/sounds/`
2. Steam's `steamui/sounds/` — if the **Xbox 360 Blades Sounds** Millennium plugin is
   installed, Blades picks up its `x360_*.wav` files automatically.

To use the Xbox 360 Blades sounds without Millennium:

```bash
git clone https://github.com/Blade04208/xbox360-blades-sounds /tmp/x360-sounds
mkdir -p ~/.config/blades-linux/sounds
cp /tmp/x360-sounds/sounds/*.wav ~/.config/blades-linux/sounds/
```

| File | Plays on |
|---|---|
| `x360_focus.wav` | moving between items |
| `x360_select.wav` | select |
| `x360_back.wav` | back |
| `x360_guide_open.wav` / `x360_guide_close.wav` | guide (PS button) |
| `x360_notify.wav` | notifications |
| `x360_launch.wav` | launching a game |
| `x360_inactive.wav` | nothing there (end of blades, nothing to go back to) |
| `x360_key.wav` | on-screen keyboard keys |
| `nxe_unlock.wav` | signing in |

Any sound can also be replaced with a file named after it: `move`, `select`, `back`, `blade`,
`guideOpen`, `guideClose`, `signIn`, `notify`, `error`, `boot`, `toggle`, `launch`, `inactive`,
`key` (`.wav`, `.ogg`, `.mp3` or `.flac`). Sounds without a file keep the built-in version.
Switch between the pack and built-in sounds in **System → Launcher Settings → Sound pack**.
