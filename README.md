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

All UI sounds are synthesized in [`src/audio/sounds.ts`](src/audio/sounds.ts) (original, no samples).
Custom sound packs (drop-in `.wav`/`.ogg` files) arrive with the theme system.
