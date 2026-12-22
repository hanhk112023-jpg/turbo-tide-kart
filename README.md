# Turbo Tide Kart

Turbo Tide Kart is a self-contained HTML5 canvas arcade kart racer set on a sunlit coastal lagoon circuit. Race 3 laps against 7 AI rivals, hop into tight drifts to release tiered mini-turbos, and grab floating item crates for boosts, bananas, shells, and stars.

## Features

- **8 Racers**: Choose from Tide, Manta, Kelp, Sunburst, Coral, Squall, Drift, or Barnacle and race the remaining 7 AI karts.
- **Closed Coastal Circuit**: Arc-length-parameterized Catmull-Rom spline track with curbs, sand shoulders, outer bumper barriers, painted boost pads, palms, beach umbrellas, sailboats, and a rotating lighthouse beam.
- **3-Lap Race Flow**: Live background attract mode on the start screen, `3-2-1-GO!` countdown with launch-boost window, checkpoint-verified lap counter, and animated podium standings.
- **Drift Mini-Turbo**: Hop and hold drift while steering through corners to charge three boost tiers (cyan Mini, amber Super, magenta Ultra) and release for a speed burst.
- **Item Boxes & Power-Ups**:
  - **Boost (Turbo Surge)**: Immediate burst of speed with flame trail.
  - **Banana (Banana Peel)**: Drops behind your kart and spins out pursuers.
  - **Shell (Tide Shell)**: Launches forward along the circuit, bouncing off edges and spinning out rivals.
  - **Star (Solar Star)**: Temporary invincibility, higher top speed, off-road immunity, and ram knockouts.
- **HUD & Minimap**: Position (`1st`–`8th`), lap (`1 / 3`), race timer, speedometer, drift-charge meter, held item slot, and live closed-loop minimap.
- **Procedural Audio**: Web Audio engine hum, countdown beeps, drift tier chimes, turbo whoosh, item cues, and finish fanfare with mute toggle.

## Controls

| Key | Action |
| --- | --- |
| `W` / `↑` | Accelerate |
| `S` / `↓` | Brake / Reverse |
| `A` / `D` or `←` / `→` | Steer |
| `Shift` / `Z` | Hop & Drift (release to trigger mini-turbo) |
| `Space` / `E` | Use held item |
| `R` | Restart race |
| `M` | Mute / unmute audio |
| `Enter` | Start race / Race again |

## Project Structure

- `game/index.html` — Complete self-contained playable HTML5 canvas kart racer (zero external dependencies).
- `main.ts` — Crash-safe TypeScript entrypoint that packages `game/index.html`, any present screenshots, and metadata into `dossier.json` under `MAKEFUN_OUTPUT_DIR` (or `/output`).
- `screenshots/` *(optional)* — Place `.png`, `.jpg`, `.jpeg`, `.webp`, or `.gif` captures here to include them automatically in the dossier.

## Running

### Play the Game

Open `game/index.html` directly in any modern browser, or serve the `game/` directory with any static HTTP server.

### Build the Dossier

```bash
MAKEFUN_OUTPUT_DIR=./out node main.ts
```

When `MAKEFUN_OUTPUT_DIR` is omitted, `main.ts` writes to `/output` (falling back to `./output` if `/output` is not writable). It outputs `dossier.json` with `schema`, `cover`, `images`, and `text` keys along with the staged `game/index.html` and any copied images, exiting with code `0`.

[![make.fun · best-kart-racer-game-20261222-1600](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/hanhk112023-jpg/turbo-tide-kart/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/hanhk112023-jpg/turbo-tide-kart/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
