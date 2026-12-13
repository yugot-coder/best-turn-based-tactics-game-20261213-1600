'use strict';
/* Deterministic screenshot staging via ?shot=cover|deploy|ability|victory.
   Every scene is the real game state, frozen mid-action for the camera. */
ET.placeUnit = function placeUnit(state, name, x, y, hp) {
  const u = state.units.find((unit) => unit.name === name);
  if (!u) return null;
  u.x = x; u.y = y;
  u.px = ET.tileCenterX(x); u.py = ET.tileCenterY(y);
  if (hp !== undefined) u.hp = hp;
  return u;
};

/* Shared mid-battle tableau: party across the bridge, warlord in view. */
ET.stageMidBattle = function stageMidBattle(state) {
  ET.startBattle(state, 0);
  state.frozen = true;
  state.round = 3;
  ET.placeUnit(state, 'Ser Bram', 6, 3, 27);
  ET.placeUnit(state, 'Lyra', 4, 2, 24);
  ET.placeUnit(state, 'Pyra', 5, 4, 19);
  ET.placeUnit(state, 'Mira', 4, 5, 26);
  ET.placeUnit(state, 'Shade', 6, 5, 21);
  ET.placeUnit(state, 'Snag', 8, 3, 11);
  ET.placeUnit(state, 'Urzog', 8, 4, 22);
  ET.placeUnit(state, 'Vess', 10, 1, 20);
  ET.placeUnit(state, 'Morva', 10, 6, 16);
  ET.placeUnit(state, 'Fang', 8, 6, 15);
  ET.placeUnit(state, 'Grik', 9, 5, 16);
  ET.placeUnit(state, 'Kargath', 10, 3, 44);
  state.log = [
    'Shade slips across the bridge!',
    'Lyra hits Snag for 9.',
    'Kargath bellows a challenge.',
    '— Round 3: your move —',
  ];
};

ET.stageShot = function stageShot(state, shot) {
  if (shot === 'deploy') {
    state.screen = 'title';
    state.frozen = true;
    return;
  }
  if (shot === 'cover') {
    ET.stageMidBattle(state);
    const pyra = state.units.find((u) => u.name === 'Pyra');
    const orc = state.units.find((u) => u.name === 'Urzog');
    ET.selectUnit(state, pyra);
    state.hover = { x: orc.x, y: orc.y };
    state.forecastOverride = { attacker: pyra, defender: orc };
    return;
  }
  if (shot === 'ability') {
    ET.stageMidBattle(state);
    const pyra = state.units.find((u) => u.name === 'Pyra');
    ET.selectUnit(state, pyra);
    state.abilityMode = 'area';
    state.hover = { x: 8, y: 4 };
    state.abilityFx = { tiles: ET.plusArea(8, 4), t: 0, kind: 'fire' };
    const orc = ET.placeUnit(state, 'Urzog', 8, 4, 12);
    const goblin = ET.placeUnit(state, 'Snag', 8, 3, 6);
    const warg = ET.placeUnit(state, 'Fang', 8, 5, 9);
    orc.burn = 2; goblin.burn = 2;
    ET.addFloatText(state, orc.px, orc.py - 52, '-10', '#ffd34d', true);
    ET.addFloatText(state, goblin.px, goblin.py - 52, '-10', '#ffd34d', true);
    ET.addFloatText(state, warg.px, warg.py - 52, '-10', '#ffd34d', true);
    ET.addFloatText(state, orc.px + 46, orc.py - 84, 'BURN', '#ff7a3c');
    ET.burstParticles(state, ET.tileCenterX(8), ET.tileCenterY(4), '#ff7a3c', 42, 190);
    ET.burstParticles(state, ET.tileCenterX(8), ET.tileCenterY(3), '#ffb347', 24, 150);
    state.log = ['Pyra unleashes Fireball!', 'Urzog is burning.', '— Round 3: your move —'];
    return;
  }
  if (shot === 'victory') {
    ET.stageMidBattle(state);
    for (const u of state.units) {
      if (u.side === 'enemy') { u.dead = true; u.hp = 0; }
    }
    state.round = 6;
    state.stats = { kills: 7, heroDeaths: 0, damageDealt: 148, mapsCleared: 1 };
    state.screen = 'victory';
    state.selected = null;
    ET.refreshHighlights(state);
  }
};
