'use strict';
/* Combat math: hit chance, damage, counters, abilities, status effects. */
ET.forecast = function forecast(state, attacker, defender) {
  const hillBonus = ET.isHill(state, attacker.x, attacker.y) ? 2 : 0;
  const cover = ET.coverAt(state, defender.x, defender.y);
  const hit = ET.clamp(85 + (hillBonus ? 10 : 0) - cover, 35, 98);
  const dmg = Math.max(1, attacker.atk + hillBonus - defender.def);
  let counter = null;
  if (defender.hp - dmg > 0 && ET.canStrike(state, defender, attacker.x, attacker.y)) {
    const cHill = ET.isHill(state, defender.x, defender.y) ? 2 : 0;
    counter = {
      hit: ET.clamp(85 + (cHill ? 10 : 0) - ET.coverAt(state, attacker.x, attacker.y), 35, 98),
      dmg: Math.max(1, Math.round((defender.atk + cHill - attacker.def) * 0.7)),
    };
  }
  return { hit, dmg, cover, counter, lethal: dmg >= defender.hp };
};

ET.addFloatText = function addFloatText(state, x, y, text, color, big) {
  state.floaters.push({ x, y, text, color, big: !!big, t: 0, ttl: state.frozen ? 9999 : 1.15 });
};
ET.burstParticles = function burstParticles(state, cx, cy, color, count, speed) {
  for (let i = 0; i < count; i++) {
    const a = state.rng() * Math.PI * 2;
    const v = (0.3 + state.rng() * 0.7) * (speed || 90);
    state.particles.push({
      x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40,
      life: 0, ttl: 0.45 + state.rng() * 0.5, color, size: 2 + state.rng() * 3.5,
    });
  }
};
ET.logLine = function logLine(state, text) {
  state.log.unshift(text);
  if (state.log.length > 7) state.log.pop();
};

ET.applyDamage = function applyDamage(state, target, amount, sourceLabel) {
  target.hp -= amount;
  if (target.side === 'enemy') state.stats.damageDealt += amount;
  target.flash = 0.35;
  ET.addFloatText(state, target.px, target.py - 44, '-' + amount, '#ffd34d', amount >= 12);
  ET.burstParticles(state, target.px, target.py - 10, '#ff9a3c', 14, 110);
  if (target.hp <= 0 && !target.dead) {
    target.hp = 0; target.dead = true;
    ET.addFloatText(state, target.px, target.py - 66, 'SLAIN', '#ff6b5e', true);
    ET.burstParticles(state, target.px, target.py - 12, '#e0524a', 30, 150);
    ET.logLine(state, target.name + ' falls' + (sourceLabel ? ' to ' + sourceLabel : '') + '.');
    if (target.side === 'enemy') state.stats.kills++; else state.stats.heroDeaths++;
    ET.audio.play('death');
  }
};

/* One basic attack with hit roll and possible counterattack. */
ET.resolveAttack = function resolveAttack(state, attacker, defender) {
  const f = ET.forecast(state, attacker, defender);
  attacker.facing = defender.x >= attacker.x ? 1 : -1;
  ET.audio.play(attacker.range > 1 ? 'shoot' : 'slash');
  if (state.rng() * 100 < f.hit) {
    ET.applyDamage(state, defender, f.dmg, attacker.name);
    ET.logLine(state, attacker.name + ' hits ' + defender.name + ' for ' + f.dmg + '.');
  } else {
    ET.addFloatText(state, defender.px, defender.py - 44, 'MISS', '#cfd8e3');
    ET.logLine(state, attacker.name + ' misses ' + defender.name + '.');
  }
  if (!defender.dead && f.counter && state.rng() * 100 < f.counter.hit) {
    ET.applyDamage(state, attacker, f.counter.dmg, defender.name + "'s counter");
    ET.logLine(state, defender.name + ' counters for ' + f.counter.dmg + '.');
  }
};

/* Plus-shaped area (center + 4 neighbours) clipped to the board. */
ET.plusArea = function plusArea(x, y) {
  return [[x, y], [x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]
    .filter(([ax, ay]) => ax >= 0 && ay >= 0 && ax < ET.COLS && ay < ET.ROWS)
    .map(([ax, ay]) => ({ x: ax, y: ay }));
};

/* Signature abilities. target is a tile {x,y}; returns true if it fired. */
ET.useAbility = function useAbility(state, unit, target) {
  const foeSide = unit.side === 'hero' ? 'enemy' : 'hero';
  const foesAt = (tiles) => tiles.map((t) => ET.unitAt(state, t.x, t.y))
    .filter((u) => u && u.side === foeSide);
  ET.audio.play('ability');
  switch (unit.cls) {
    case 'knight': {
      const hits = foesAt(ET.plusArea(unit.x, unit.y).filter((t) => t.x !== unit.x || t.y !== unit.y));
      hits.forEach((u) => ET.applyDamage(state, u, 8, 'Cleave'));
      ET.burstParticles(state, unit.px, unit.py - 14, '#bcd6f5', 26, 160);
      ET.logLine(state, unit.name + ' cleaves ' + hits.length + ' foe(s)!');
      return hits.length > 0;
    }
    case 'archer': case 'mage': {
      const isFire = unit.cls === 'mage';
      const area = ET.plusArea(target.x, target.y);
      state.abilityFx = { tiles: area, t: 0, kind: isFire ? 'fire' : 'volley' };
      foesAt(area).forEach((u) => {
        ET.applyDamage(state, u, isFire ? 10 : 7, ET.CLASSES[unit.cls].ability.name);
        if (isFire && !u.dead) { u.burn = 2; ET.addFloatText(state, u.px, u.py - 62, 'BURN', '#ff7a3c'); }
      });
      ET.burstParticles(state, ET.tileCenterX(target.x), ET.tileCenterY(target.y),
        isFire ? '#ff7a3c' : '#e6d9a8', 34, 170);
      ET.logLine(state, unit.name + ' unleashes ' + ET.CLASSES[unit.cls].ability.name + '!');
      return true;
    }
    case 'cleric': {
      const ally = ET.unitAt(state, target.x, target.y);
      if (!ally || ally.side !== 'hero') return false;
      const healed = Math.min(14, ally.maxHp - ally.hp);
      ally.hp += healed;
      ET.addFloatText(state, ally.px, ally.py - 44, '+' + healed, '#7fe8a8', true);
      ET.burstParticles(state, ally.px, ally.py - 16, '#7fe8a8', 22, 80);
      ET.audio.play('heal');
      ET.logLine(state, unit.name + ' mends ' + ally.name + ' (+' + healed + ').');
      return true;
    }
    case 'rogue': {
      const victim = ET.unitAt(state, target.x, target.y);
      if (!victim || victim.side !== foeSide) return false;
      ET.applyDamage(state, victim, Math.max(1, unit.atk + 8 - victim.def), 'Backstab');
      if (!victim.dead && state.rng() < 0.65) {
        victim.stun = 1;
        ET.addFloatText(state, victim.px, victim.py - 62, 'STUNNED', '#ffe27a');
      }
      ET.logLine(state, unit.name + ' backstabs ' + victim.name + '!');
      return true;
    }
    case 'warlord': {
      const hits = foesAt(ET.plusArea(unit.x, unit.y).filter((t) => t.x !== unit.x || t.y !== unit.y));
      hits.forEach((u) => ET.applyDamage(state, u, 9, 'Ember Slam'));
      ET.burstParticles(state, unit.px, unit.py - 10, '#ff7a3c', 36, 180);
      ET.logLine(state, unit.name + ' slams the ground in embers!');
      return hits.length > 0;
    }
    default: return false;
  }
};

/* Start-of-phase status ticks: burn damage, stun skip, cooldowns. */
ET.tickStatuses = function tickStatuses(state, side) {
  for (const u of ET.livingUnits(state, side)) {
    if (u.burn > 0) {
      u.burn--;
      ET.applyDamage(state, u, 3, 'burning');
      ET.logLine(state, u.name + ' burns for 3.');
    }
    if (u.cooldown > 0) u.cooldown--;
  }
};
