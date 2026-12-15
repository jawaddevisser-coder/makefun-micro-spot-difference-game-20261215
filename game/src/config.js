// Twin Lanterns — level table, board geometry and scoring constants. One job: the numbers
// every other module agrees on, so a level is tuned here and nowhere else.

export const VIEW = { width: 1280, height: 720 };

// The two picture panels. Scene coordinates run 0..590 by 0..472 inside either panel.
export const PANEL = { y: 118, width: 590, height: 472, leftX: 28, rightX: 662 };
export const HEADER_H = 104;
export const FOOTER_Y = 604;

export const SCORE = {
  find: 100,          // base points for one difference found
  comboStep: 25,      // extra points per combo rung (finds in a row, no miss between)
  wrongPenalty: 50,   // points lost on a wrong click
  wrongSeconds: 3,    // seconds lost on a wrong click
  hintCost: 75,       // points a hint costs
  secondBonus: 5,     // points per second left when a level is cleared
};

// Eight hand-tuned scenes. differences and the clock rise together; hints shrink late,
// so the last levels ask for real studying. `props` are the object kinds the scene is
// built from (drawn in props.js); `sky`/`ground` paint the backdrop (scene-backdrops.js).
export const LEVELS = [
  { name: 'Lantern Market', theme: 'market', differences: 5, seconds: 100, hints: 3,
    sky: ['#241243', '#4a2160', '#8a3b5e'], ground: '#2c1836', accent: '#ffb84d',
    props: ['lantern', 'stall', 'banner', 'crate', 'bulb', 'sign', 'cat', 'jar'] },
  { name: 'Dawn Harbour', theme: 'harbour', differences: 6, seconds: 110, hints: 3,
    sky: ['#2b4a7a', '#7a6a9a', '#f2a65e'], ground: '#1d3a5c', accent: '#ffd27a',
    props: ['boat', 'buoy', 'gull', 'crate', 'lantern', 'sail', 'barrel', 'flag'] },
  { name: 'Tea Garden', theme: 'garden', differences: 7, seconds: 115, hints: 3,
    sky: ['#bfe3d8', '#e8f3d8', '#fdf3d0'], ground: '#5d8a4e', accent: '#e2703a',
    props: ['tree', 'bush', 'stoneLantern', 'bench', 'flower', 'umbrella', 'teapot', 'bird'] },
  { name: "Clockmaker's Workshop", theme: 'workshop', differences: 8, seconds: 120, hints: 3,
    sky: ['#3a2a1e', '#5c4030', '#7a5638'], ground: '#2e2018', accent: '#f2c14e',
    props: ['clock', 'gear', 'lamp', 'bookStack', 'key', 'hourglass', 'candle', 'jar'] },
  { name: 'Coral Aquarium', theme: 'aquarium', differences: 9, seconds: 125, hints: 2,
    sky: ['#0a3a5c', '#0f5c7a', '#178a8a'], ground: '#c2a878', accent: '#ff8a7a',
    props: ['fish', 'coral', 'shell', 'starfish', 'bubbles', 'seaweed', 'crab', 'pearl'] },
  { name: 'Snow Camp', theme: 'snow', differences: 10, seconds: 130, hints: 2,
    sky: ['#1c2c54', '#33507e', '#7a9ac2'], ground: '#e8eef6', accent: '#ff9a5c',
    props: ['tent', 'pine', 'snowman', 'sled', 'lantern', 'campfire', 'mug', 'flag'] },
  { name: 'Old Library', theme: 'library', differences: 11, seconds: 140, hints: 2,
    sky: ['#2c1e2e', '#46304a', '#5c4460'], ground: '#241820', accent: '#e8b84d',
    props: ['bookStack', 'candle', 'globe', 'clock', 'plant', 'scroll', 'lamp', 'key'] },
  { name: 'Rainy City', theme: 'city', differences: 12, seconds: 150, hints: 2,
    sky: ['#2a3448', '#46536e', '#6e7c96'], ground: '#232b3c', accent: '#ffd27a',
    props: ['umbrella', 'streetLamp', 'sign', 'puddle', 'windowBlock', 'cat', 'tram', 'banner'] },
];

// Endless Mix: a fresh seed on a random theme, difficulty creeping up every clear.
export const ENDLESS = { baseDifferences: 8, maxDifferences: 14, seconds: 140, hints: 2 };

export const STORAGE_KEY = 'twin-lanterns-progress-v1';
