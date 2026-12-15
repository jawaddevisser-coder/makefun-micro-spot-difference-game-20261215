# Twin Lanterns — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![make.fun rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/jawaddevisser-coder/makefun-micro-spot-difference-game-20261215/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![make.fun reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/jawaddevisser-coder/makefun-micro-spot-difference-game-20261215/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Two near-identical pictures hang side by side like twin lanterns — and a handful of
small lies hide between them. A lantern changed colour. A cat lost its stripes. A
tram grew a window. Find every difference before the clock drains.

Eight hand-tuned scenes, all painted procedurally on canvas (no image files, no
network): **Lantern Market, Dawn Harbour, Tea Garden, Clockmaker's Workshop, Coral
Aquarium, Snow Camp, Old Library, Rainy City** — then an **Endless Mix** that deals a
fresh seeded scene every round. Differences climb from 5 to 12, the clock and your
hint stock tighten as you go, and every scene is built from twenty detailed objects
so the lies have somewhere fair to hide: vanished, appeared, recoloured, nudged,
resized, or one detail flipped (lit/unlit, striped/plain, one dot more).

## How to play

- **Click a difference in either picture.** A ring lands on both panels at once,
  with a chime that climbs as your combo grows.
- **The big counter** always says how many are still hiding; the bar under the
  header drains with the clock and turns red when time is short.
- **Wrong clicks cost 3 seconds and 50 points** and break your combo.
- **Hints (H)** are limited per level: one pulsing ring around a difference you
  have not found, for 75 points.
- Clear a level for **1–3 stars** (accuracy, time left, hints spent), unlock the
  next scene, and chase a best score. Progress saves in `localStorage`.
- Keys: **H** hint · **P** pause · **R** restart · **M** mute · **Esc** level map ·
  **1–8** jump to a level · arrows + Enter on the map.

Sound is procedural WebAudio — find chimes, a wrong-click buzz, a hint glissando,
a clear arpeggio and a quiet pad under play. No audio files either.

## Run it

```sh
node serve.ts          # then open http://localhost:8080
```

Or open `game/index.html` from any static server. The hand-in program copies
`game/` and `screenshots/` to the output directory and writes `dossier.json`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are staged deterministically: `?shot=1` … `?shot=4` (see `shots.json`).

## Layout

- `game/index.html` — the page; one canvas, one module script.
- `game/src/config.js` — level table, board geometry, scoring constants.
- `game/src/rng.js` — seeded randomness; same seed, same scene.
- `game/src/props.js` — every drawable object, painted from canvas primitives.
- `game/src/scene-backdrops.js` — the eight painted stages behind the props.
- `game/src/differences.js` — scene generation and the six fair mutation kinds.
- `game/src/state.js` — rules: clock, combo, penalties, hints, stars, progress.
- `game/src/render-panels.js` — the two pictures, found rings, hint ring, sparkles.
- `game/src/render-ui.js` — header counter, timer bar, footer, level map, cards.
- `game/src/input.js` — mouse and keyboard, hit-testing what the renderer draws.
- `game/src/audio.js` — procedural WebAudio sound and ambience.
- `game/src/shots.js` — deterministic screenshot staging.
- `game/src/main.js` — canvas, animation loop, wiring.
- `main.ts` / `serve.ts` — hand-in program and local static server (Node 22).
- `vendor/makefun-game.ts` — the make.fun kit library, copied unchanged.

## License

MIT — see [LICENSE](LICENSE).
