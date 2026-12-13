'use strict';
/* Game state, turn flow, enemy phase sequencing, render loop. */
ET.newState = function newState(seed) {
  return {
    screen: 'title', phase: 'player', mapIndex: 0, round: 1,
    grid: ET.MAPS[0].rows.map((r) => r.split('')),
    units: [], selected: null, hover: null, mouse: null,
    reach: null, threat: null, abilityMode: null, abilityFx: null,
    log: [], floaters: [], particles: [], buttons: [],
    busy: false, anim: null, frozen: false, forecastOverride: null,
    rng: ET.makeRng(seed || 12345),
    stats: { kills: 0, heroDeaths: 0, damageDealt: 0, mapsCleared: 0 },
  };
};

ET.spawnMapUnits = function spawnMapUnits(state, mapIndex) {
  const map = ET.MAPS[mapIndex];
  const scale = 1 + mapIndex * 0.18;
  state.units = [];
  ET.HERO_ROSTER.forEach(([cls, name], i) => {
    const [x, y] = map.heroes[i];
    state.units.push(ET.makeUnit(cls, name, 'hero', x, y, 1));
  });
  const nameUse = {};
  for (const [cls, x, y] of map.enemies) {
    const names = ET.ENEMY_NAMES[cls];
    const idx = nameUse[cls] = (nameUse[cls] || 0);
    nameUse[cls]++;
    state.units.push(ET.makeUnit(cls, names[idx % names.length], 'enemy', x, y, scale));
  }
};

ET.startBattle = function startBattle(state, mapIndex, freshCampaign) {
  state.mapIndex = mapIndex;
  state.grid = ET.MAPS[mapIndex].rows.map((r) => r.split(''));
  state.screen = 'battle';
  state.phase = 'player';
  state.round = 1;
  state.abilityMode = null; state.abilityFx = null;
  state.floaters = []; state.particles = []; state.busy = false; state.anim = null;
  state.forecastOverride = null;
  if (freshCampaign || mapIndex === 0) {
    state.stats = { kills: 0, heroDeaths: 0, damageDealt: 0, mapsCleared: 0 };
  }
  ET.spawnMapUnits(state, mapIndex);
  state.log = [ET.MAPS[mapIndex].objective + '.', 'Your move, commander.'];
  ET.selectUnit(state, ET.livingUnits(state, 'hero')[0]);
  ET.audio.play('turn');
};

ET.selectUnit = function selectUnit(state, unit) {
  state.selected = unit;
  state.abilityMode = null;
  ET.refreshHighlights(state);
};
ET.refreshHighlights = function refreshHighlights(state) {
  const sel = state.selected;
  state.reach = null; state.threat = null;
  if (!sel || sel.dead || sel.side !== 'hero' || state.phase !== 'player') return;
  if (!sel.moved) state.reach = ET.reachableTiles(state, sel);
  else state.reach = new Map([[ET.key(sel.x, sel.y), { x: sel.x, y: sel.y, cost: 0, prev: null }]]);
  if (!sel.acted) state.threat = ET.threatTiles(state, sel, state.reach);
};
ET.cycleHero = function cycleHero(state) {
  const ready = ET.livingUnits(state, 'hero').filter((u) => !(u.moved && u.acted));
  if (!ready.length) return;
  const idx = ready.indexOf(state.selected);
  ET.selectUnit(state, ready[(idx + 1) % ready.length]);
  ET.audio.play('click');
};
ET.afterHeroAction = function afterHeroAction(state, unit) {
  if (ET.checkBattleEnd(state)) return;
  if (unit.moved && unit.acted) {
    const next = ET.livingUnits(state, 'hero').find((u) => !(u.moved && u.acted));
    ET.selectUnit(state, next || unit);
  } else ET.refreshHighlights(state);
};
ET.waitUnit = function waitUnit(state, unit) {
  unit.moved = true; unit.acted = true;
  ET.logLine(state, unit.name + ' holds position.');
  ET.afterHeroAction(state, unit);
};

ET.armAbility = function armAbility(state, unit) {
  const ability = ET.CLASSES[unit.cls].ability;
  if (!ability || unit.acted || unit.cooldown > 0 || state.phase !== 'player') return;
  if (unit.cls === 'knight') {
    if (ET.useAbility(state, unit, { x: unit.x, y: unit.y })) {
      unit.acted = true;
      unit.cooldown = ability.cd;
      ET.afterHeroAction(state, unit);
    } else ET.logLine(state, 'No enemy adjacent for Cleave.');
    return;
  }
  state.abilityMode = (unit.cls === 'archer' || unit.cls === 'mage') ? 'area' : 'single';
  ET.audio.play('click');
  ET.logLine(state, 'Choose a target for ' + ability.name + '.');
};
ET.tryAbilityAt = function tryAbilityAt(state, unit, tile) {
  const targets = ET.abilityTargetTiles(state, unit);
  if (!targets.some((t) => t.x === tile.x && t.y === tile.y)) return false;
  const occupant = ET.unitAt(state, tile.x, tile.y);
  if (unit.cls === 'cleric' && (!occupant || occupant.side !== 'hero' || occupant.hp >= occupant.maxHp)) return false;
  if (unit.cls === 'rogue' && (!occupant || occupant.side !== 'enemy')) return false;
  if (!ET.useAbility(state, unit, tile)) return false;
  unit.acted = true;
  unit.cooldown = ET.CLASSES[unit.cls].ability.cd;
  state.abilityMode = null;
  ET.afterHeroAction(state, unit);
  return true;
};

/* Smooth tile-by-tile movement animation along a path. */
ET.animateMove = function animateMove(state, unit, path, done) {
  if (!path || path.length < 2) { done(); return; }
  state.busy = true;
  state.anim = { unit, path, seg: 1, t: 0, done };
};
ET.updateAnimation = function updateAnimation(state, dt) {
  const anim = state.anim;
  if (!anim) return;
  anim.t += dt * 5.2;
  const from = anim.path[anim.seg - 1], to = anim.path[anim.seg];
  const u = anim.unit;
  u.facing = to.x > from.x ? 1 : to.x < from.x ? -1 : u.facing;
  const k = Math.min(1, anim.t);
  u.px = ET.tileCenterX(from.x) + (ET.tileCenterX(to.x) - ET.tileCenterX(from.x)) * k;
  u.py = ET.tileCenterY(from.y) + (ET.tileCenterY(to.y) - ET.tileCenterY(from.y)) * k;
  if (anim.t >= 1) {
    u.x = to.x; u.y = to.y;
    u.px = ET.tileCenterX(to.x); u.py = ET.tileCenterY(to.y);
    anim.seg++; anim.t = 0;
    if (anim.seg >= anim.path.length) {
      state.anim = null;
      state.busy = false;
      anim.done();
    }
  }
};

ET.checkBattleEnd = function checkBattleEnd(state) {
  if (state.screen !== 'battle') return true;
  const boss = state.units.find((u) => u.cls === 'warlord');
  const foesLeft = ET.livingUnits(state, 'enemy').length;
  const heroesLeft = ET.livingUnits(state, 'hero').length;
  if ((boss && boss.dead) || foesLeft === 0) {
    state.screen = 'victory';
    state.stats.mapsCleared = Math.max(state.stats.mapsCleared, state.mapIndex + 1);
    ET.audio.play('victory');
    return true;
  }
  if (heroesLeft === 0) {
    state.screen = 'defeat';
    ET.audio.play('defeat');
    return true;
  }
  return false;
};

ET.endPlayerTurn = function endPlayerTurn(state) {
  state.phase = 'enemy';
  state.abilityMode = null;
  ET.refreshHighlights(state);
  ET.logLine(state, '— Enemy phase —');
  ET.audio.play('turn');
  ET.tickStatuses(state, 'enemy');
  if (ET.checkBattleEnd(state)) return;
  const queue = ET.livingUnits(state, 'enemy').slice()
    .sort((a, b) => b.spd - a.spd);
  state.busy = true;
  const step = () => {
    if (state.screen !== 'battle') { state.busy = false; return; }
    const enemy = queue.shift();
    if (!enemy) { ET.beginPlayerPhase(state); return; }
    if (enemy.dead) { step(); return; }
    if (enemy.stun > 0) {
      enemy.stun--;
      ET.logLine(state, enemy.name + ' is stunned and skips!');
      ET.addFloatText(state, enemy.px, enemy.py - 50, 'STUNNED', '#ffe27a');
      setTimeout(step, 420);
      return;
    }
    state.selected = enemy;
    const plan = ET.planEnemyTurn(state, enemy);
    const path = plan ? ET.pathTo(plan.reach, plan.moveTo.x, plan.moveTo.y) : null;
    const act = () => {
      if (ET.enemyWantsSlam(state, enemy)) {
        ET.useAbility(state, enemy, { x: enemy.x, y: enemy.y });
        enemy.cooldown = ET.CLASSES.warlord.ability.cd;
      } else if (plan && plan.attack && !plan.attack.dead &&
          ET.canStrike(state, enemy, plan.attack.x, plan.attack.y)) {
        ET.resolveAttack(state, enemy, plan.attack);
      }
      if (ET.checkBattleEnd(state)) { state.busy = false; return; }
      setTimeout(step, 480);
    };
    if (path && path.length > 1) ET.animateMove(state, enemy, path, () => { state.busy = true; act(); });
    else act();
  };
  setTimeout(step, 520);
};

ET.beginPlayerPhase = function beginPlayerPhase(state) {
  state.busy = false;
  state.phase = 'player';
  state.round++;
  ET.tickStatuses(state, 'hero');
  if (ET.checkBattleEnd(state)) return;
  for (const hero of ET.livingUnits(state, 'hero')) {
    hero.moved = false; hero.acted = false;
    if (hero.stun > 0) {
      hero.stun--;
      hero.moved = true; hero.acted = true;
      ET.logLine(state, hero.name + ' is stunned and skips!');
    }
  }
  ET.logLine(state, '— Round ' + state.round + ': your move —');
  ET.audio.play('turn');
  const first = ET.livingUnits(state, 'hero').find((u) => !(u.moved && u.acted));
  ET.selectUnit(state, first || null);
};

ET.updateEffects = function updateEffects(state, dt) {
  if (state.frozen) return;
  for (const u of state.units) if (u.flash > 0) u.flash -= dt;
  state.floaters = state.floaters.filter((f) => (f.t += dt) < f.ttl);
  for (const p of state.particles) {
    p.life += dt;
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt;
  }
  state.particles = state.particles.filter((p) => p.life < p.ttl);
  if (state.abilityFx && (state.abilityFx.t += dt) > 0.9) state.abilityFx = null;
};

ET.render = function render(ctx, state, time) {
  state.buttons = [];
  ctx.fillStyle = '#241a10';
  ctx.fillRect(0, 0, ET.W, ET.H);
  ET.drawBoard(ctx, state, time);
  ET.drawUnits(ctx, state, time);
  ET.drawPartyStrip(ctx, state, time);
  ET.drawSidePanel(ctx, state, time);
  ET.drawTopBar(ctx, state, time);
  if (state.screen === 'title') ET.drawTitleScreen(ctx, state, time);
  if (state.screen === 'victory' || state.screen === 'defeat') ET.drawEndScreen(ctx, state, time);
};

ET.fitCanvas = function fitCanvas(canvas) {
  const scale = Math.min(window.innerWidth / ET.W, window.innerHeight / ET.H);
  canvas.style.width = Math.floor(ET.W * scale) + 'px';
  canvas.style.height = Math.floor(ET.H * scale) + 'px';
};

ET.boot = function boot() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(window.location.search);
  const seed = Number(params.get('seed')) || 12345;
  const state = ET.newState(seed);
  ET.spawnMapUnits(state, 0);
  ET.selectUnit(state, ET.livingUnits(state, 'hero')[0]);
  if (params.get('shot')) ET.stageShot(state, params.get('shot'));
  ET.bindInput(canvas, state);
  ET.fitCanvas(canvas);
  window.addEventListener('resize', () => ET.fitCanvas(canvas));
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    ET.updateAnimation(state, dt);
    ET.updateEffects(state, dt);
    ET.render(ctx, state, state.frozen ? 1.25 : now / 1000);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
};
document.addEventListener('DOMContentLoaded', ET.boot);
