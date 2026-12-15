// Scene generation and the differences themselves. A scene is a grid of props placed by
// a seeded rng (jittered so it never looks like a grid); the right panel is the same
// list with N fair mutations applied — an object gone, an object added, a colour
// swapped, a nudge sideways, a size change, or a detail flipped (lit/unlit, striped,
// one more dot). Every mutation knows its centre and click radius, and carries a plain
// label ("The lantern changed colour") the game shows when it is found.

import { makeRng, pick, range, shuffled } from './rng.js';

// [main, tone] colourways per kind. A recolour difference swaps to another entry, so
// the change is always a real hue change, never a shade nobody could swear to.
const COLOURWAYS = {
  lantern: [['#e2543e', '#f2a65e'], ['#f2c14e', '#e2703a'], ['#3e9a8a', '#7ad8c2'], ['#7a5cc9', '#b49ae8']],
  bulb: [['#ffd27a', '#f2a65e'], ['#ff8a7a', '#e2543e'], ['#7ad8c2', '#3e9a8a']],
  stall: [['#c94f4f', '#fdf6e8'], ['#3e7a9a', '#fdf6e8'], ['#e2703a', '#f7e3b8']],
  banner: [['#e2543e', '#f2c14e'], ['#3e9a8a', '#fdf6e8'], ['#7a5cc9', '#f2a7c2']],
  crate: [['#a8763e', '#6e4a2e'], ['#8a6238', '#54381e'], ['#b8894e', '#7a5638']],
  sign: [['#3e7a5c', '#f2e4c2'], ['#8a3b4e', '#f2e4c2'], ['#3e5c8a', '#f2e4c2']],
  cat: [['#3a3448', '#241f30'], ['#e08a3e', '#b8641e'], ['#8a94a8', '#5c6a80'], ['#f2ead8', '#cbbfa4']],
  jar: [['#7ab8c9', '#3e7a9a'], ['#c98ab8', '#8a4a7a'], ['#9ac97a', '#5c8a42']],
  boat: [['#c94f4f', '#8a3232'], ['#3e7a9a', '#2c5670'], ['#e8a13e', '#b8741e']],
  sail: [['#fdf6e8', '#e2543e'], ['#f7e3b8', '#3e7a9a'], ['#e8f0f7', '#e2703a']],
  buoy: [['#e2543e', '#b83a28'], ['#f2a65e', '#c9742e'], ['#3e9a8a', '#2c7263']],
  gull: [['#fdf6e8', '#c9d4de'], ['#e8eef4', '#a8b8c9']],
  bird: [['#e2543e', '#a83a28'], ['#3e8ac9', '#2c6496'], ['#f2c14e', '#c9962e']],
  barrel: [['#8a6238', '#54381e'], ['#6e7a8a', '#46536e'], ['#7a4a3a', '#4e2e22']],
  flag: [['#c94f4f', '#fdf6e8'], ['#3e7a9a', '#f2c14e'], ['#3e9a5c', '#fdf6e8']],
  tree: [['#3e7a42', '#2c5c30'], ['#5c9a4e', '#3e7a42'], ['#c9742e', '#a85a1e']],
  pine: [['#2c5c46', '#1e4232'], ['#3a6e54', '#274e3a']],
  bush: [['#4e8a42', '#38662e'], ['#5c9a4e', '#426e38']],
  stoneLantern: [['#9aa4ae', '#6e7884'], ['#b0a898', '#7e7668']],
  bench: [['#8a6238', '#6e4a2e'], ['#5c7a4e', '#42603a'], ['#7a4a5c', '#5c3644']],
  flower: [['#f2a7c2', '#f2c14e'], ['#e2543e', '#f7e3b8'], ['#b49ae8', '#f2c14e'], ['#fdf6e8', '#e2703a']],
  umbrella: [['#c94f4f', '#fdf6e8'], ['#3e7a9a', '#f2c14e'], ['#7a5cc9', '#f2a7c2']],
  teapot: [['#3e8a9a', '#2c6470'], ['#c94f6e', '#96384e'], ['#e8e0d0', '#b8a888']],
  clock: [['#c94f4f', '#6e4a2e'], ['#3e5c8a', '#2c3a54'], ['#8a6238', '#54381e']],
  gear: [['#c9a24d', '#8a6e2e'], ['#a8b0ba', '#6e7884'], ['#b8734d', '#7e4e2e']],
  lamp: [['#e2703a', '#b8541e'], ['#3e7a5c', '#2c5c42'], ['#7a5cc9', '#5c42a0']],
  streetLamp: [['#ffd27a', '#1e2735']],
  bookStack: [['#7a3b3b', '#3e5c4e'], ['#3e5c8a', '#8a6238'], ['#5c4460', '#74603a']],
  key: [['#e8b84d', '#a87e28'], ['#c9d4de', '#8a94a8']],
  hourglass: [['#e8b84d', '#6e4a2e'], ['#7ad8c2', '#3a2c20']],
  candle: [['#f2ead8', '#c9a24d'], ['#e8a7b8', '#a86e7e'], ['#a7c9e8', '#6e8aa8']],
  fish: [['#f2a65e', '#e2703a'], ['#4eb8c9', '#2c7a9a'], ['#f2d24e', '#c9a22e'], ['#e87ab8', '#b84e8a']],
  coral: [['#ff8a7a', '#e2543e'], ['#f2a7c2', '#c96e96'], ['#ffb84d', '#e2703a']],
  shell: [['#f2d8c2', '#d8a888'], ['#f2c2d4', '#c98aa8'], ['#e8e0f2', '#a898c9']],
  starfish: [['#f2a65e', '#c9742e'], ['#e87ab8', '#b84e8a'], ['#f2d24e', '#c9a22e']],
  bubbles: [['#bfe8f7', '#7ac2de']],
  seaweed: [['#2e8a5c', '#1e6642'], ['#3ea86e', '#2c7a4e']],
  crab: [['#e2543e', '#b83a28'], ['#f2762e', '#c2541e']],
  pearl: [['#f2e4d8', '#d8b8a8'], ['#e8d8f2', '#b8a0c9']],
  tent: [['#e2703a', '#b8541e'], ['#3e7a9a', '#2c5670'], ['#c94f4f', '#963838']],
  snowman: [['#c94f4f', '#8a3232'], ['#3e7a9a', '#2c5670'], ['#3e9a5c', '#2c7263']],
  sled: [['#c94f4f', '#8a6238'], ['#3e7a9a', '#6e4a2e']],
  campfire: [['#e2703a', '#f2a65e']],
  mug: [['#c94f4f', '#fdf6e8'], ['#3e7a9a', '#f2c14e'], ['#3e9a5c', '#fdf6e8']],
  globe: [['#4e9ac9', '#7ab87a'], ['#3e8ab8', '#c9b87a']],
  plant: [['#c9744d', '#a85a34'], ['#7a8a9a', '#5c6a7a']],
  scroll: [['#c94f4f', '#a8763e'], ['#3e5c8a', '#a8763e']],
  puddle: [['#546a8a', '#7a96b8'], ['#465c7e', '#6884a8']],
  windowBlock: [['#5c4a6e', '#3e3249'], ['#4e5c72', '#333f4e'], ['#6e5244', '#4a382c']],
  tram: [['#c94f4f', '#f2c14e'], ['#3e7a5c', '#f2e4c2'], ['#e8a13e', '#8a3232']],
};

// How big each kind reads; a tram is wide, a bulb is small. Times a per-prop jitter.
const KIND_SIZE = {
  stall: 46, tram: 50, windowBlock: 44, boat: 44, tent: 46, tree: 44, pine: 42,
  bench: 42, umbrella: 40, sail: 40, bookStack: 38, globe: 38, snowman: 40,
  bulb: 27, gull: 32, bird: 33, key: 34, mug: 32, flower: 34, bubbles: 36,
  pearl: 38, puddle: 42, banner: 40, sign: 38, cat: 38, crab: 40, fish: 40,
};

const KIND_LABEL = {
  lantern: 'lantern', bulb: 'festoon bulb', stall: 'market stall', banner: 'bunting',
  crate: 'crate', sign: 'signpost', cat: 'cat', jar: 'jar', boat: 'boat', sail: 'sail',
  buoy: 'buoy', gull: 'gull', bird: 'bird', barrel: 'barrel', flag: 'flag', tree: 'tree',
  pine: 'pine', bush: 'bush', stoneLantern: 'stone lantern', bench: 'bench',
  flower: 'flower', umbrella: 'umbrella', teapot: 'teapot', clock: 'clock', gear: 'gear',
  lamp: 'lamp', streetLamp: 'street lamp', bookStack: 'book stack', key: 'key',
  hourglass: 'hourglass', candle: 'candle', fish: 'fish', coral: 'coral', shell: 'shell',
  starfish: 'starfish', bubbles: 'bubbles', seaweed: 'seaweed', crab: 'crab',
  pearl: 'oyster', tent: 'tent', snowman: 'snowman', sled: 'sled', campfire: 'campfire',
  mug: 'mug', globe: 'globe', plant: 'plant', scroll: 'scroll', puddle: 'puddle',
  windowBlock: 'tower block', tram: 'tram',
};

const MUTATION_LABEL = {
  hide: (kind) => `The ${kind} vanished`,
  add: (kind) => `A ${kind} appeared`,
  recolour: (kind) => `The ${kind} changed colour`,
  shift: (kind) => `The ${kind} moved`,
  resize: (kind) => `The ${kind} changed size`,
  variant: (kind) => `The ${kind} changed its detail`,
};

// Slots the props stand on: six columns, four rows, jittered. The bottom row sits on
// each scene's floor band; the top row keeps clear of the panel frame.
const COLUMNS = [66, 158, 250, 342, 434, 524];
const ROWS = [76, 172, 268, 380];

function makeProp(rng, kind, x, y) {
  const [color, tone] = pick(rng, COLOURWAYS[kind] ?? [['#c94f4f', '#8a3232']]);
  return {
    kind, x, y,
    size: (KIND_SIZE[kind] ?? 37) * range(rng, 0.88, 1.1),
    color, tone,
    variant: rng() < 0.5 ? 1 : 0,
    flip: rng() < 0.35,
  };
}

/**
 * Build one scene: `props` for the left panel, `rightProps` for the right, and
 * `differences` — each { id, x, y, radius, label, found } in scene coordinates.
 */
export function buildScene(level, seed, differenceCount) {
  const rng = makeRng(seed);
  const slots = shuffled(rng, COLUMNS.flatMap((x) => ROWS.map((y) => ({ x, y }))));
  const kinds = [];
  while (kinds.length < slots.length) kinds.push(...shuffled(rng, level.props));

  // Twenty props stand; the spare slots are where "appeared" differences can land.
  const standing = slots.slice(0, 20);
  const spare = slots.slice(20);
  const props = standing.map((slot, i) => makeProp(
    rng, kinds[i],
    slot.x + range(rng, -17, 17),
    slot.y + range(rng, -13, 13),
  ));
  // Back rows first so nearer props overlap the ones behind them.
  props.sort((a, b) => a.y - b.y);

  const rightProps = props.map((prop) => ({ ...prop }));
  const mutationKinds = shuffled(rng,
    ['hide', 'recolour', 'shift', 'variant', 'resize', 'add',
     'recolour', 'variant', 'hide', 'shift', 'variant', 'recolour']);
  const targets = shuffled(rng, props.map((_, i) => i));
  const differences = [];
  let spareIndex = 0;

  for (let n = 0; n < differenceCount; n += 1) {
    let mutation = mutationKinds[n % mutationKinds.length];
    if (mutation === 'add' && spareIndex >= spare.length) mutation = 'variant';
    if (mutation === 'add') {
      const slot = spare[spareIndex];
      spareIndex += 1;
      const kind = pick(rng, level.props);
      const added = makeProp(rng, kind, slot.x + range(rng, -14, 14), slot.y + range(rng, -10, 10));
      rightProps.push(added);
      rightProps.sort((a, b) => a.y - b.y);
      differences.push({
        id: n, x: added.x, y: added.y, radius: Math.max(36, added.size * 1.08),
        label: MUTATION_LABEL.add(KIND_LABEL[kind] ?? kind), found: false, foundAt: 0,
      });
      continue;
    }
    const index = targets[n];
    const original = props[index];
    const twin = rightProps.find((prop) => prop.x === original.x && prop.y === original.y
      && prop.kind === original.kind);
    const label = MUTATION_LABEL[mutation](KIND_LABEL[original.kind] ?? original.kind);
    if (mutation === 'hide') {
      rightProps.splice(rightProps.indexOf(twin), 1);
    } else if (mutation === 'recolour') {
      const ways = COLOURWAYS[original.kind] ?? [];
      const others = ways.filter(([color]) => color !== original.color);
      if (others.length > 0) [twin.color, twin.tone] = pick(rng, others);
      else twin.variant = original.variant ? 0 : 1;
    } else if (mutation === 'shift') {
      const dx = (rng() < 0.5 ? -1 : 1) * range(rng, 17, 26);
      twin.x = Math.min(548, Math.max(42, twin.x + dx));
      twin.y = Math.min(428, Math.max(48, twin.y + range(rng, -8, 8)));
    } else if (mutation === 'resize') {
      twin.size = original.size * (rng() < 0.5 ? 0.66 : 1.42);
    } else { // variant: flip the detail switch
      twin.variant = original.variant ? 0 : 1;
    }
    differences.push({
      id: n,
      x: mutation === 'shift' ? (original.x + twin.x) / 2 : original.x,
      y: original.y,
      radius: Math.max(37, original.size * 1.12),
      label, found: false, foundAt: 0,
    });
  }
  return { props, rightProps, differences };
}
