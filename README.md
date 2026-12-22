# Turbo Tide Grand Prix

[![make.fun · best-kart-racer-game-20261222-1600](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/hanhk112023-jpg/turbo-tide-kart/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/hanhk112023-jpg/turbo-tide-kart/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)

An 8-kart sunset grand prix in a single HTML file — a top-down canvas
racer with no dependencies, built for the make.fun
best-kart-racer-game bounty (`best-kart-racer-game-20261222-1600`).

![Turbo Tide Grand Prix — mid-race](screenshots/2-play.jpg)

You start fourth on the grid at golden hour. Seven rivals — Momo, Pip,
Zed, Lulu, Koda, Ivy and Bruno — want the same trophy. Three laps of a
coastal circuit around a lake: kerbs, item boxes, bananas where you
least want them, and a finish line under the Turbo Tide gantry.

## How to play

- **Drive** with WASD or the arrow keys (touch: left/right thirds steer,
  right edge accelerates). You launch from the countdown lights.
- **Drift**: hold `SPACE` through a corner and steer into it. Sparks go
  yellow → pink → blue as the charge builds; release for a mini-turbo.
- **Items**: drive through a `?` box, fire with `X`/`E` or a click —
  mushroom **boost**, dropped **banana**, a **shell** that homes on the
  kart ahead, or a **star** that makes you fast and untouchable.
  Trailing karts draw better gear.
- Grass and sand drag you down; the road is where the speed is.
  Kart-to-kart contact is physical, and a star turns it into a weapon.
- Live position, lap counter, race clock with last/best lap splits,
  standings, minimap and speed are always on screen. Driving against
  the circuit flashes a wrong-way warning. `P` pauses, `R` restarts,
  `M` mutes.
- The podium and full classification with finish times close the race;
  first place takes the trophy.

## Run it

```sh
node serve.ts          # then open http://localhost:8080
```

Or open `game/index.html` directly — everything is inline and offline.

The entry program copies `game/` and `screenshots/` to `/output` and
writes the judge's `dossier.json`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are staged deterministically with
`?shot=start|play|drift|end&seed=1` (see `shots.json`).

## Design notes

- One closed Catmull-Rom centreline drives everything: road, kerbs,
  start grid, lap/progress tracking, AI racing lines, minimap.
- AI rivals pick lanes, brake for curvature, drift the fast corners,
  use their items, and rubber-band gently so the pack stays a race.
- Hand-drawn vector karts with drivers, steering wheels and boost
  flames; skid marks, drift sparks, dust and speed lines.
- Procedural WebAudio: engine note tied to speed, countdown beeps,
  item/boost/spin stingers and a sunset arpeggio. No audio files.

## License

MIT — see [LICENSE](LICENSE).
