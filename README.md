# Blades for Linux

A fullscreen, controller-first game launcher for Linux in the style of the Xbox 360 "Blades"
dashboard — with full DualSense support and PlayStation button prompts.

See [docs/PLAN.md](docs/PLAN.md) for the full roadmap.

## Status

**Phase 0–1 done:** blades shell, navigation, sounds, PS glyphs, guide overlay, launcher settings.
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

In phase 1 the controller is read through Chromium's gamepad support (DualSense works over USB
and Bluetooth). Phase 2 switches to SDL for the lightbar, rumble, battery level and in-game PS button.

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
