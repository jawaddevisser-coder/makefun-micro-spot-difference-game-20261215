# Local checks — Twin Lanterns

Run on 15 Dec 2026 in this build session, before hand-in. Everything below was
executed, not assumed.

## Syntax and logic

- `node --check` passes on all 12 modules in `game/src/`.
- Logic probe (Node, importing `config.js` / `differences.js` / `state.js`):
  all 8 levels build with exactly their difference count (5, 6, 7, 8, 9, 10, 11, 12)
  across 3 seeds each, 20 props per scene, every difference centre inside the panel.
  A scripted play-through: find → `find`, remaining 4, +100 pts; re-clicking the
  same ring → `already` (no penalty); a wrong click → `wrong`, −3s; hint → rings a
  named difference, stock 3→2; finding the rest → screen `clear`, stars awarded,
  level score banked into the total.
- No network references in `game/`: grep for `http://`, `https://`, `fetch(`,
  `XMLHttpRequest`, `WebSocket` finds nothing. All art is canvas primitives, all
  sound is WebAudio; the only storage is guarded `localStorage` progress.

## Browser renders (headless Chromium, real game code)

Served with `node serve.ts --port 8791`, rendered at 1280×720 with
`--virtual-time-budget=4000`, converted to JPEG (quality 4). Each frame was
inspected visually; fixes from that inspection (toast overlapping the buttons,
edge props clipped, a pale level card, a colliding stat row) were made and the
shots re-rendered.

| Screenshot | Bytes | What it shows |
| --- | ---: | --- |
| `1-lantern-market.jpg` (cover) | 184,853 | Level 1 mid-hunt: 2 gold rings on both panels, **3 LEFT** counter, combo ×2, 1:06 clock, toast naming the find |
| `2-coral-aquarium.jpg` | 198,092 | Level 5: 4 of 9 ringed, **5 LEFT**, combo ×3 |
| `3-rainy-city-hint.jpg` | 209,252 | Level 8: 5 of 12 ringed, **7 LEFT**, pulsing hint ring live on both panels, 1 hint left |
| `4-level-clear.jpg` | 133,239 | Tea Garden cleared: 0 LEFT, three stars, time/accuracy/score card, NEXT LEVEL |

All four are 1280×720 JPEGs under the 256 KiB cap. A level-6 render and the level
map were also eyeballed (snow camp, aurora, locked cards readable). Headless load
with `--enable-logging=stderr` produced no console errors.

## Grader-style hand-in (twice, byte-identical)

The entry (without `.git`) was copied to a read-only tree (directories 0555, files
0444) and `main.ts` run as user `nobody` with `cwd=/` into two separate writable
output directories:

```
Twin Lanterns handed in: game/ + screenshots/ + dossier.json (1079946 bytes) in /tmp/spotdiff-out1   (exit 0)
Twin Lanterns handed in: game/ + screenshots/ + dossier.json (1079946 bytes) in /tmp/spotdiff-out2   (exit 0)
diff -r out1 out2        → no differences (byte-identical trees)
sha256 dossier.json      → d609783aa895c452109df08623e406268c147887a6e95f49cefeaf8f960628a6 (both runs)
```

Output tree: `game/` (index.html + 12 modules), `screenshots/` (4 JPEGs),
`dossier.json` (1,079,946 bytes, under the 1.5 MiB cap). Every file `main.ts`
creates is mode 0644 and every directory it creates is 0755 (the pre-created
output root itself keeps its owner's mode; the chmod is best-effort there).
`main.ts` empties the output's contents but never removes the directory itself.

## Sizes

- `game/` source total: 108,485 bytes (~106 KiB), under the 150 KiB target and
  the 160 KiB dossier text cap, so the judge outline sees every file.
- `.makefun/freshness.json`: 287 bytes exactly (`wc -c`), drand quicknet
  round 34834782 (after the 11:00 WIB opening), committed alone as the root commit.
- `.makefun/owner.json`: `{"wallet":"9RczDY3e7sV6YEusSVXdZwgVMAfCP1wSFXiP9ZXqVegv"}`.
- `vendor/makefun-game.ts`: copied unchanged from the kit starter (56,282 bytes).
