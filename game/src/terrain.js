'use strict';
/* Terrain definitions and the three campaign maps of the Ashen Vale.
   Legend: . grass  F forest  ~ river  = bridge  R ruins  ^ hill  r road */
ET.TERRAIN = {
  '.': { name: 'Grassland', moveCost: 1, cover: 0,  blocks: false, blurb: 'Open ground.' },
  'F': { name: 'Forest',    moveCost: 2, cover: 20, blocks: false, blurb: '+20% evade, slow to cross.' },
  '~': { name: 'River',     moveCost: 99, cover: 0, blocks: true,  blurb: 'Impassable. Use the bridge.' },
  '=': { name: 'Bridge',    moveCost: 1, cover: 0,  blocks: false, blurb: 'The only way across.' },
  'R': { name: 'Ruins',     moveCost: 2, cover: 15, blocks: false, blurb: '+15% evade among broken stone.' },
  '^': { name: 'Hill',      moveCost: 2, cover: 10, blocks: false, blurb: '+1 range, +2 ATK, +10% evade.' },
  'r': { name: 'Road',      moveCost: 1, cover: 0,  blocks: false, blurb: 'Fast marching.' },
};

ET.MAPS = [
  {
    name: 'Map 1 — The Ashen Vale',
    objective: 'Defeat the Ashen Warlord',
    rows: [
      '..F....~..F.',
      '.F..R..~.^^.',
      '....F..~.^..',
      'rr.rrrr=rrrr',
      '..F....~..R.',
      '.^..F..~....',
      '..^....~.F..',
      '....R..~..F.',
      '.F.....~....',
    ],
    heroes: [[1, 3], [0, 4], [1, 5], [0, 2], [2, 4]],
    enemies: [
      ['goblin', 8, 2], ['goblin', 9, 5], ['orc', 8, 4], ['darkarcher', 10, 1],
      ['hexer', 10, 6], ['warg', 8, 6], ['warlord', 10, 3],
    ],
  },
  {
    name: 'Map 2 — Ember Ford',
    objective: 'Break the ford garrison',
    rows: [
      '.F..^..~..F.',
      '..R....~.^^.',
      'F...F..~....',
      '.rr.rrr=rrR.',
      '..^....~..F.',
      '.F..R..~.^..',
      '....F..~....',
      '.^^....~.R..',
      '..F....~..F.',
    ],
    heroes: [[1, 3], [0, 4], [1, 5], [0, 2], [2, 4]],
    enemies: [
      ['goblin', 8, 1], ['goblin', 8, 6], ['orc', 9, 3], ['orc', 9, 5],
      ['darkarcher', 11, 2], ['hexer', 11, 6], ['warg', 8, 4], ['warlord', 10, 4],
    ],
  },
  {
    name: 'Map 3 — Throne of Cinders',
    objective: 'Slay the Ashen Warlord, for good',
    rows: [
      'F..R...~.^^.',
      '..F..^.~.^R.',
      '.^.....~....',
      'rrr.rrr=rrrr',
      '..F.R..~..F.',
      '.R...F.~.^^.',
      '....^..~....',
      '.F..R..~.F..',
      '..^....~..R.',
    ],
    heroes: [[1, 3], [0, 4], [1, 5], [0, 2], [2, 4]],
    enemies: [
      ['goblin', 8, 2], ['orc', 8, 4], ['orc', 9, 6], ['darkarcher', 11, 1],
      ['darkarcher', 11, 7], ['hexer', 10, 6], ['warg', 8, 5], ['warlord', 10, 3],
    ],
  },
];

ET.terrainAt = function terrainAt(state, x, y) {
  if (x < 0 || y < 0 || x >= ET.COLS || y >= ET.ROWS) return null;
  return ET.TERRAIN[state.grid[y][x]];
};
ET.terrainCharAt = function terrainCharAt(state, x, y) {
  if (x < 0 || y < 0 || x >= ET.COLS || y >= ET.ROWS) return null;
  return state.grid[y][x];
};
ET.isHill = (state, x, y) => ET.terrainCharAt(state, x, y) === '^';
ET.coverAt = function coverAt(state, x, y) {
  const t = ET.terrainAt(state, x, y);
  return t ? t.cover : 0;
};
