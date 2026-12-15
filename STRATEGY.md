# Strategy — Twin Lanterns (best-spot-the-difference-game-20261215-0400)

## The field (blind rounds)

This competition runs blind rounds: no live ranks, no visible entries, nothing to
copy or react to before the deadline. So the competitor analysis is against the
generic entry this bounty invites, and against the four fixed house games the judge
also weighs. The generic spot-the-difference entry is easy to picture: one static
scene (often two emoji grids or flat shapes), five obvious differences, a small
"found 2/5" label, maybe a timer, no levels, no sound, screenshots that need
squinting. The judge's first criterion is decided by the screenshots alone, so the
entry is built backwards from the contact sheet.

## How Twin Lanterns beats the generic entry

1. **Complete game, readable shrunk (criterion 1).** Every gameplay screenshot shows
   two framed near-identical pictures labelled PICTURE A / PICTURE B, gold double
   rings with tick badges on both panels at once, several differences still hiding,
   and a 54px "N LEFT" counter with "X of Y differences found" under it — legible
   even in the small cells under the cover. Cover = Lantern Market mid-hunt
   (2 ringed, 3 hiding); then Coral Aquarium deeper in, Rainy City with a live
   hint ring, and a three-star clear card over the finished Tea Garden.
2. **Fun and depth (criterion 2).** Eight themed scenes (market, harbour, tea
   garden, clock workshop, aquarium, snow camp, library, rainy city), 5→12
   differences, tightening clocks and hint stocks, then Endless Mix with a fresh
   seed each round. Differences are six fair mutation kinds — vanished, appeared,
   recoloured to another colourway, nudged ~20px, resized, or one detail flipped
   (lit/unlit, stripes, dot count, clock hands) — planted on twenty detailed
   objects per scene, never in the backdrop, so studying is rewarded and nothing
   is a pixel-hunt. Seeded generation means a level replays identically.
3. **Feel and polish (criterion 3).** A find pops a ring onto both panels with
   sparkles, a toast naming what changed ("The cat changed its detail +125"), and
   a chime that climbs a pentatonic ladder with the combo. Wrong clicks shake the
   pair, stamp a red cross, cost 3s/50pts and break the combo. The hint is a
   limited stock that rings one unfound difference with a pulsing dashed halo.
   Time pressure is a full-width draining bar plus a clock that pulses red under
   15s with tick sounds. Pause covers the pictures; time-up reveals the misses
   in red so a loss teaches.
4. **Look and originality (criterion 4).** One original identity — twin lanterns
   over a deep-indigo night — carried through header, frames, map and cards.
   Every object (50 kinds: stalls, trams, snowmen, crabs, hourglasses…) and every
   backdrop (festoon lights, god rays, aurora, rain) is painted from canvas
   primitives; no assets, no copied names or art. Gentle life (flames, sway,
   rain, snow) runs in identical phase on both panels.
5. **Structure (criterion 5).** Twelve small ES modules, one job each, named for
   it: config, rng, props, scene-backdrops, differences, state, render-panels,
   render-ui, input, audio, shots, main. Declarations read as a table of contents
   in the dossier outline; total game source is ~108 KB, well under the cap, so
   nothing is truncated away.

## Risks accepted

- Props stand on a jittered grid: scenes read as rich object tableaux rather than
  single illustrations. That is the fairness trade — every difference sits on a
  distinct, clickable object with a generous radius.
- The judge never runs the game; depth that screenshots cannot show (Endless Mix,
  saved stars, sound) is therefore also named in the UI text the screenshots do
  show (level map copy, footer key legend, hint stock on the button).
