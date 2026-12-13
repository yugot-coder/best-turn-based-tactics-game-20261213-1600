'use strict';
/* Unit classes: five heroes with a signature ability each, six enemy kinds. */
ET.CLASSES = {
  knight: { label: 'Knight', hp: 34, atk: 11, def: 5, mov: 4, range: 1, minRange: 1, spd: 6,
    color: '#4a7fc9', trim: '#d9e6f5', weapon: 'sword',
    ability: { name: 'Cleave', cd: 3, desc: 'Hit every adjacent enemy for 8.' } },
  archer: { label: 'Archer', hp: 24, atk: 10, def: 2, mov: 5, range: 3, minRange: 2, spd: 9,
    color: '#4f9e57', trim: '#e6d9a8', weapon: 'bow',
    ability: { name: 'Volley', cd: 3, desc: 'Rain arrows: 7 dmg in a plus area.' } },
  mage: { label: 'Mage', hp: 22, atk: 13, def: 1, mov: 4, range: 3, minRange: 1, spd: 7,
    color: '#8a4fc9', trim: '#ffb347', weapon: 'staff',
    ability: { name: 'Fireball', cd: 3, desc: '10 dmg + Burn in a plus area.' } },
  cleric: { label: 'Cleric', hp: 26, atk: 8, def: 3, mov: 4, range: 2, minRange: 1, spd: 8,
    color: '#e8e2d0', trim: '#e8b64c', weapon: 'mace',
    ability: { name: 'Mend', cd: 2, desc: 'Heal an ally for 14 HP.' } },
  rogue: { label: 'Rogue', hp: 26, atk: 12, def: 3, mov: 6, range: 1, minRange: 1, spd: 11,
    color: '#3c4450', trim: '#c94f6d', weapon: 'dagger',
    ability: { name: 'Backstab', cd: 3, desc: 'Adjacent strike: +8 dmg, may stun.' } },
  goblin: { label: 'Goblin', hp: 16, atk: 8, def: 1, mov: 5, range: 1, minRange: 1, spd: 8,
    color: '#6da544', trim: '#3f5a26', weapon: 'dagger' },
  orc: { label: 'Orc Brute', hp: 30, atk: 12, def: 4, mov: 4, range: 1, minRange: 1, spd: 5,
    color: '#7a8a4a', trim: '#4a3a26', weapon: 'axe' },
  darkarcher: { label: 'Dark Archer', hp: 20, atk: 10, def: 2, mov: 5, range: 3, minRange: 2, spd: 9,
    color: '#4a3a5e', trim: '#9a6dc9', weapon: 'bow' },
  hexer: { label: 'Hexer', hp: 20, atk: 12, def: 1, mov: 4, range: 3, minRange: 1, spd: 7,
    color: '#5e2a3a', trim: '#e0524a', weapon: 'staff' },
  warg: { label: 'Warg', hp: 22, atk: 11, def: 2, mov: 7, range: 1, minRange: 1, spd: 12,
    color: '#6b5a4a', trim: '#3a2f26', weapon: 'fangs' },
  warlord: { label: 'Ashen Warlord', hp: 52, atk: 15, def: 6, mov: 4, range: 1, minRange: 1, spd: 6,
    color: '#3a3a42', trim: '#ff7a3c', weapon: 'greataxe', boss: true,
    ability: { name: 'Ember Slam', cd: 3, desc: 'Slam: 9 dmg to adjacent heroes.' } },
};
ET.HERO_ROSTER = [
  ['knight', 'Ser Bram'], ['archer', 'Lyra'], ['mage', 'Pyra'],
  ['cleric', 'Mira'], ['rogue', 'Shade'],
];
ET.ENEMY_NAMES = {
  goblin: ['Snag', 'Grik', 'Nib'], orc: ['Urzog', 'Mog', 'Thrak'],
  darkarcher: ['Vess', 'Nyx'], hexer: ['Morva', 'Sibil'], warg: ['Fang', 'Rusk'],
  warlord: ['Kargath'],
};

let unitSerial = 0;
ET.makeUnit = function makeUnit(cls, name, side, x, y, powerScale) {
  const c = ET.CLASSES[cls];
  const scale = powerScale || 1;
  const hp = Math.round(c.hp * scale);
  return {
    id: ++unitSerial, cls, name, side, x, y,
    hp, maxHp: hp, atk: Math.round(c.atk * scale), def: c.def,
    mov: c.mov, range: c.range, minRange: c.minRange, spd: c.spd,
    moved: false, acted: false, cooldown: 0,
    burn: 0, stun: 0, flash: 0, dead: false,
    px: ET.tileCenterX(x), py: ET.tileCenterY(y), facing: side === 'hero' ? 1 : -1,
  };
};
ET.unitLabel = (u) => u.name + ' · ' + ET.CLASSES[u.cls].label;
ET.effectiveRange = function effectiveRange(state, u) {
  return u.range + (ET.isHill(state, u.x, u.y) ? 1 : 0);
};
ET.canStrike = function canStrike(state, u, tx, ty) {
  const d = ET.manhattan(u.x, u.y, tx, ty);
  return d >= u.minRange && d <= ET.effectiveRange(state, u);
};
