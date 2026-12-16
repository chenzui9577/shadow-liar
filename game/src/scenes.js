// scenes.js — the twelve hand-drawn scenes of THE SHADOW LIAR.
// Every object is identical in both pictures; only shadows lie. Each scene lists
// twelve actors as [kind, x, baseY, scale, colour] on a 560x520 panel, and each
// actor carries one shadow-lie (assigned by rotation in main.js from LIE_TYPES).

export const PANEL_W = 560;
export const PANEL_H = 460;

// The twelve ways a shadow can lie. `say` completes the journal sentence
// "The cat's shadow …" when the lie is exposed.
export const LIE_TYPES = [
  { id: 'swap',     tag: 'WRONG CREATURE', say: 'belongs to another creature entirely' },
  { id: 'flip',     tag: 'WRONG WAY',      say: 'falls the wrong way, against the sun' },
  { id: 'stretch',  tag: 'STRETCHED',      say: 'is stretched far too long' },
  { id: 'missing',  tag: 'MISSING',        say: 'is missing altogether' },
  { id: 'upright',  tag: 'STANDING UP',    say: 'is standing upright, watching you' },
  { id: 'shrink',   tag: 'SHRUNK',         say: 'has shrunk to a puddle' },
  { id: 'double',   tag: 'DOUBLED',        say: 'has doubled — there are two of it' },
  { id: 'detached', tag: 'DETACHED',       say: 'has wandered away from its feet' },
  { id: 'horns',    tag: 'HORNED',         say: 'has grown horns' },
  { id: 'prop',     tag: 'EXTRA PROP',     say: 'is holding an umbrella nobody owns' },
  { id: 'wave',     tag: 'WAVING',         say: 'is waving at you' },
  { id: 'twin',     tag: 'MIRRORED',       say: 'is mirrored, left for right' },
];

// Friendly names for the journal, one per actor kind.
export const KIND_LABEL = {
  tree: 'oak', pine: 'pine', palm: 'palm', cactus: 'cactus', lamp: 'lamp',
  cat: 'cat', dog: 'dog', fox: 'fox', rabbit: 'rabbit', owl: 'owl',
  mushroom: 'mushroom', umbrella: 'parasol', house: 'cottage', tent: 'tent',
  snowman: 'snowman', pumpkin: 'pumpkin', signpost: 'signpost', statue: 'statue',
  lighthouse: 'lighthouse', windmill: 'windmill', fountain: 'fountain',
  bench: 'bench', bicycle: 'bicycle', kid: 'kite-flyer', boat: 'rowboat',
  elephant: 'elephant', penguin: 'penguin', scarecrow: 'scarecrow',
  teapot: 'teapot stall', balloon: 'balloon seller', torii: 'torii gate',
  camel: 'camel', giraffe: 'giraffe', flamingo: 'flamingo', witch: 'witch',
  robot: 'robot', rocket: 'rocket', igloo: 'igloo', bridge: 'bridge troll',
  sunflower: 'sunflower', beehive: 'beehive', gramophone: 'gramophone',
};

// When a shadow swaps creature, this is whose shadow it borrows.
export const SWAP_TO = {
  cat: 'owl', dog: 'rabbit', fox: 'cat', rabbit: 'dog', owl: 'cat',
  elephant: 'giraffe', giraffe: 'elephant', camel: 'flamingo', flamingo: 'camel',
  penguin: 'snowman', snowman: 'penguin', kid: 'witch', witch: 'kid',
  robot: 'statue', statue: 'robot', scarecrow: 'windmill', windmill: 'scarecrow',
  tree: 'mushroom', mushroom: 'tree', pine: 'lighthouse', lighthouse: 'pine',
  palm: 'umbrella', umbrella: 'palm', cactus: 'lamp', lamp: 'cactus',
  house: 'tent', tent: 'house', boat: 'bicycle', bicycle: 'boat',
  fountain: 'teapot', teapot: 'fountain', bench: 'signpost', signpost: 'bench',
  pumpkin: 'beehive', beehive: 'pumpkin', sunflower: 'gramophone',
  gramophone: 'sunflower', balloon: 'rocket', rocket: 'balloon',
  igloo: 'bridge', bridge: 'igloo', torii: 'house',
};

// Back row sits at y≈356 (small), front row at y≈482 (large). Colours are the
// actor's main paint; paint.js derives shading from them.
export const SCENES = [
  {
    name: 'Desert Oasis Dawn', tier: 1, par: 150, backdrop: 'dunes',
    sky: ['#ffd9a0', '#ff9e7a'], ground: '#f2c879', groundDark: '#dfa856',
    hill: '#e8b06a', sun: { x: 478, y: 74, r: 34, color: '#fff3c4' },
    actors: [
      ['palm', 62, 356, 0.95, '#2e9e6b'], ['camel', 168, 360, 0.8, '#c98d4e'],
      ['cactus', 268, 354, 0.85, '#3d9970'], ['tent', 372, 360, 0.85, '#e2603f'],
      ['flamingo', 472, 358, 0.8, '#ff7fa5'], ['signpost', 510, 356, 0.8, '#8a5a33'],
      ['fox', 78, 482, 1.0, '#e87f35'], ['umbrella', 182, 486, 1.05, '#e23e57'],
      ['elephant', 300, 484, 1.0, '#8d99c9'], ['mushroom', 402, 486, 0.95, '#d64545'],
      ['kid', 478, 484, 1.0, '#2a9d8f'], ['cat', 512, 486, 0.9, '#4a4a68'],
    ],
  },
  {
    name: 'Snowy Village Noon', tier: 1, par: 150, backdrop: 'pines',
    sky: ['#bfe3ff', '#eaf6ff'], ground: '#f4f9ff', groundDark: '#d7e7f7',
    hill: '#cfe4f7', sun: { x: 84, y: 66, r: 30, color: '#fff8d6' },
    actors: [
      ['house', 70, 360, 0.9, '#b5533c'], ['pine', 172, 356, 0.95, '#2f7d5b'],
      ['snowman', 262, 358, 0.85, '#ffffff'], ['lamp', 352, 356, 0.9, '#3b4a6b'],
      ['penguin', 442, 358, 0.8, '#33415e'], ['igloo', 506, 360, 0.85, '#e8f2fb'],
      ['dog', 72, 484, 1.0, '#a9713f'], ['bench', 180, 486, 1.0, '#7a4a2b'],
      ['rabbit', 282, 484, 0.95, '#cfd6e4'], ['tree', 386, 486, 1.05, '#5b7d4f'],
      ['kid', 478, 484, 1.0, '#e23e57'], ['cat', 514, 486, 0.9, '#e8a13a'],
    ],
  },
  {
    name: 'Jungle Ruins', tier: 1, par: 165, backdrop: 'ruins',
    sky: ['#a8e6b0', '#e8ffd9'], ground: '#7cb45e', groundDark: '#5d9445',
    hill: '#6aa852', sun: { x: 492, y: 62, r: 28, color: '#fff8c9' },
    actors: [
      ['palm', 58, 356, 0.95, '#2e9e6b'], ['statue', 158, 360, 0.85, '#9aa39b'],
      ['mushroom', 252, 358, 0.85, '#8e44ad'], ['owl', 342, 356, 0.8, '#8a5a33'],
      ['tree', 438, 358, 0.95, '#3d8b4f'], ['signpost', 508, 356, 0.8, '#6e4a26'],
      ['elephant', 84, 484, 1.0, '#93a5c4'], ['fox', 196, 486, 1.0, '#e87f35'],
      ['fountain', 300, 486, 1.0, '#7fb3c8'], ['rabbit', 398, 484, 0.95, '#e8e2d4'],
      ['umbrella', 478, 486, 1.0, '#f2b33d'], ['cat', 514, 486, 0.9, '#3a3a52'],
    ],
  },
  {
    name: 'Beach Boardwalk', tier: 1, par: 165, backdrop: 'sea',
    sky: ['#8fd8ff', '#dff7ff'], ground: '#f7dd9a', groundDark: '#ecc978',
    hill: '#5ec8d8', sun: { x: 496, y: 60, r: 32, color: '#fff3b0' },
    actors: [
      ['lighthouse', 64, 362, 0.95, '#e23e57'], ['boat', 172, 360, 0.85, '#2a7f9e'],
      ['palm', 272, 356, 0.9, '#2e9e6b'], ['umbrella', 368, 358, 0.9, '#ff7fa5'],
      ['flamingo', 462, 358, 0.8, '#ff8fab'], ['lamp', 510, 356, 0.85, '#2f5d6b'],
      ['dog', 76, 484, 1.0, '#d9a05b'], ['bicycle', 188, 486, 1.0, '#e2603f'],
      ['kid', 292, 484, 1.0, '#4361ee'], ['bench', 394, 486, 1.0, '#8a5a33'],
      ['cat', 476, 486, 0.95, '#f2f2f2'], ['penguin', 512, 484, 0.9, '#33415e'],
    ],
  },
  {
    name: 'Autumn Orchard', tier: 2, par: 180, backdrop: 'hills',
    sky: ['#ffd9b3', '#fff1d6'], ground: '#c98d4e', groundDark: '#a9713f',
    hill: '#d9a05b', sun: { x: 88, y: 70, r: 30, color: '#ffe9b0' },
    actors: [
      ['tree', 62, 358, 0.95, '#d97b36'], ['scarecrow', 162, 360, 0.85, '#b5533c'],
      ['beehive', 256, 358, 0.85, '#f2b33d'], ['house', 356, 360, 0.85, '#8a5a33'],
      ['sunflower', 452, 356, 0.9, '#f7c948'], ['windmill', 508, 362, 0.9, '#a9713f'],
      ['fox', 78, 484, 1.0, '#e87f35'], ['pumpkin', 182, 486, 1.0, '#e8720c'],
      ['dog', 284, 484, 1.0, '#7a4a2b'], ['mushroom', 386, 486, 0.95, '#c0392b'],
      ['rabbit', 474, 484, 0.95, '#d8cdb8'], ['owl', 512, 484, 0.9, '#6e4a26'],
    ],
  },
  {
    name: 'Sakura Park Picnic', tier: 2, par: 180, backdrop: 'hills',
    sky: ['#ffd6e8', '#fff0f6'], ground: '#a8dba8', groundDark: '#86c186',
    hill: '#f4b8d0', sun: { x: 486, y: 66, r: 30, color: '#fff6d8' },
    actors: [
      ['tree', 64, 358, 0.95, '#f28bb4'], ['torii', 168, 362, 0.9, '#d64545'],
      ['lamp', 262, 356, 0.9, '#5b4a68'], ['bench', 356, 360, 0.9, '#8a5a33'],
      ['tree', 452, 358, 0.9, '#f7a8c4'], ['signpost', 510, 356, 0.8, '#6e4a26'],
      ['cat', 76, 486, 1.0, '#f2f2f2'], ['teapot', 186, 486, 1.0, '#7fb3c8'],
      ['kid', 290, 484, 1.0, '#e23e57'], ['dog', 392, 484, 1.0, '#e8dcc8'],
      ['umbrella', 476, 486, 1.0, '#f28bb4'], ['rabbit', 512, 484, 0.9, '#ffffff'],
    ],
  },
  {
    name: 'Mountain Lake Camp', tier: 2, par: 195, backdrop: 'peaks',
    sky: ['#a8c8ec', '#e3f0ff'], ground: '#8fbc7a', groundDark: '#6f9c5c',
    hill: '#7a9cc4', sun: { x: 92, y: 64, r: 28, color: '#fff8d6' },
    actors: [
      ['pine', 58, 356, 0.95, '#2f6d4f'], ['tent', 160, 360, 0.85, '#e8833a'],
      ['boat', 262, 360, 0.85, '#8a5a33'], ['lighthouse', 360, 362, 0.85, '#4361ee'],
      ['pine', 456, 356, 0.9, '#35785a'], ['signpost', 510, 356, 0.8, '#6e4a26'],
      ['dog', 78, 484, 1.0, '#5b4a3a'], ['mushroom', 182, 486, 0.95, '#d64545'],
      ['kid', 286, 484, 1.0, '#2a9d8f'], ['fox', 390, 484, 1.0, '#e87f35'],
      ['bicycle', 476, 486, 1.0, '#4361ee'], ['owl', 514, 484, 0.9, '#8a5a33'],
    ],
  },
  {
    name: 'Circus Fairground', tier: 2, par: 195, backdrop: 'fair',
    sky: ['#ffb3c8', '#ffe3ec'], ground: '#f2d38a', groundDark: '#e0b96a',
    hill: '#e88ca0', sun: { x: 492, y: 68, r: 30, color: '#fff3b0' },
    actors: [
      ['tent', 68, 362, 0.95, '#e23e57'], ['balloon', 172, 358, 0.85, '#4361ee'],
      ['gramophone', 266, 358, 0.85, '#b5533c'], ['lamp', 358, 356, 0.9, '#5b4a68'],
      ['elephant', 454, 360, 0.85, '#a8b4d4'], ['signpost', 510, 356, 0.8, '#8a5a33'],
      ['dog', 78, 484, 1.0, '#f2f2f2'], ['bicycle', 190, 486, 1.0, '#e23e57'],
      ['kid', 294, 484, 1.0, '#f2b33d'], ['cat', 394, 486, 0.95, '#e8a13a'],
      ['umbrella', 476, 486, 1.0, '#4361ee'], ['rabbit', 512, 484, 0.9, '#ffffff'],
    ],
  },
  {
    name: 'Volcano Island', tier: 3, par: 210, backdrop: 'volcano',
    sky: ['#ffb37a', '#ffe0b8'], ground: '#8a6a52', groundDark: '#6e5340',
    hill: '#a9713f', sun: { x: 84, y: 72, r: 32, color: '#fff0b0' },
    actors: [
      ['palm', 60, 356, 0.95, '#2e9e6b'], ['statue', 160, 360, 0.85, '#7a7a8c'],
      ['boat', 260, 360, 0.85, '#b5533c'], ['cactus', 356, 356, 0.85, '#3d9970'],
      ['flamingo', 452, 358, 0.8, '#ff7fa5'], ['lamp', 510, 356, 0.85, '#4a3a52'],
      ['cat', 78, 486, 1.0, '#5b8c5a'], ['umbrella', 186, 486, 1.05, '#e8720c'],
      ['elephant', 300, 484, 1.0, '#9aa5b8'], ['pumpkin', 402, 486, 0.95, '#e8720c'],
      ['kid', 478, 484, 1.0, '#e23e57'], ['fox', 514, 484, 0.95, '#e87f35'],
    ],
  },
  {
    name: 'Neon Alley Rain', tier: 3, par: 210, backdrop: 'alley',
    sky: ['#1d2a5e', '#3a2a6e'], ground: '#2e3352', groundDark: '#232741',
    hill: '#141a38', sun: { x: 488, y: 64, r: 24, color: '#f6ecd7', moon: true },
    actors: [
      ['lamp', 60, 356, 0.95, '#f2b33d'], ['house', 162, 362, 0.9, '#3a4470'],
      ['signpost', 258, 356, 0.85, '#ff5d7a'], ['robot', 352, 360, 0.85, '#8d99c9'],
      ['lamp', 448, 356, 0.9, '#3fe0a8'], ['bicycle', 508, 360, 0.85, '#e23e57'],
      ['cat', 78, 486, 1.0, '#2a2a3e'], ['umbrella', 186, 486, 1.05, '#ff5d7a'],
      ['dog', 292, 484, 1.0, '#6e5a4a'], ['teapot', 394, 486, 1.0, '#3fe0a8'],
      ['kid', 476, 484, 1.0, '#f2b33d'], ['owl', 514, 484, 0.9, '#5b4a68'],
    ],
  },
  {
    name: 'Moonlit Manor Garden', tier: 3, par: 225, backdrop: 'manor',
    sky: ['#232a5e', '#4a3a7a'], ground: '#33503e', groundDark: '#27402f',
    hill: '#1c2447', sun: { x: 90, y: 66, r: 30, color: '#f6ecd7', moon: true },
    actors: [
      ['house', 68, 362, 0.95, '#4a3a5e'], ['pine', 170, 356, 0.95, '#1f4a38'],
      ['statue', 262, 360, 0.85, '#9aa5b8'], ['fountain', 358, 360, 0.9, '#7fb3c8'],
      ['tree', 454, 358, 0.95, '#2a5a42'], ['lamp', 510, 356, 0.85, '#f2b33d'],
      ['witch', 80, 486, 1.0, '#5b3a8c'], ['cat', 186, 486, 1.0, '#1c1c2e'],
      ['pumpkin', 290, 486, 1.0, '#e8720c'], ['owl', 390, 484, 0.95, '#6e5a8c'],
      ['bench', 474, 486, 1.0, '#3a2f4a'], ['rabbit', 514, 484, 0.9, '#cfd6e4'],
    ],
  },
  {
    name: 'Aurora Tundra Finale', tier: 3, par: 240, backdrop: 'aurora',
    sky: ['#0d1b3e', '#1d3a5e'], ground: '#dfeaf7', groundDark: '#bccfe6',
    hill: '#2a4a6e', sun: { x: 492, y: 60, r: 22, color: '#f6ecd7', moon: true },
    actors: [
      ['igloo', 66, 360, 0.9, '#eef6fd'], ['pine', 166, 356, 0.95, '#1f4a38'],
      ['rocket', 262, 362, 0.9, '#e23e57'], ['lamp', 356, 356, 0.9, '#f2b33d'],
      ['penguin', 448, 358, 0.85, '#2a3550'], ['signpost', 510, 356, 0.8, '#8a5a33'],
      ['fox', 80, 484, 1.0, '#f2f2f2'], ['snowman', 186, 486, 1.0, '#ffffff'],
      ['robot', 292, 486, 1.0, '#8d99c9'], ['dog', 394, 484, 1.0, '#d8cdb8'],
      ['kid', 476, 484, 1.0, '#3fe0a8'], ['cat', 514, 486, 0.9, '#4a4a68'],
    ],
  },
];
