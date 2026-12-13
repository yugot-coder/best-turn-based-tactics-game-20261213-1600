'use strict';
/* Enemy AI: score every reachable tile + target pair, prefer kills, cover,
   and hurting squishy heroes; advance toward the party when out of range. */
ET.scoreEnemyAction = function scoreEnemyAction(state, enemy, tile, target) {
  const probe = Object.assign({}, enemy, { x: tile.x, y: tile.y });
  const f = ET.forecast(state, probe, target);
  let score = (f.hit / 100) * f.dmg * 2;
  if (f.lethal) score += 60;
  if (target.cls === 'cleric' || target.cls === 'mage') score += 8;
  score += ET.coverAt(state, tile.x, tile.y) * 0.25;
  if (ET.isHill(state, tile.x, tile.y)) score += 5;
  if (f.counter) score -= (f.counter.hit / 100) * f.counter.dmg * 1.2;
  score -= tile.cost * 0.4;
  return score;
};

ET.planEnemyTurn = function planEnemyTurn(state, enemy) {
  const heroes = ET.livingUnits(state, 'hero');
  if (!heroes.length) return null;
  const reach = ET.reachableTiles(state, enemy);
  let best = null;
  for (const tile of reach.values()) {
    for (const hero of heroes) {
      const d = ET.manhattan(tile.x, tile.y, hero.x, hero.y);
      const range = enemy.range + (ET.isHill(state, tile.x, tile.y) ? 1 : 0);
      if (d < enemy.minRange || d > range) continue;
      const score = ET.scoreEnemyAction(state, enemy, tile, hero);
      if (!best || score > best.score) best = { tile, target: hero, score };
    }
  }
  if (best) return { moveTo: best.tile, attack: best.target, reach };
  /* No shot available: advance to the reachable tile closest to a hero,
     favouring cover and keeping ranged units at distance. */
  let advance = null;
  for (const tile of reach.values()) {
    const nearest = Math.min(...heroes.map((h) => ET.manhattan(tile.x, tile.y, h.x, h.y)));
    let score = -nearest * 4 + ET.coverAt(state, tile.x, tile.y) * 0.3;
    if (enemy.range > 1 && nearest < enemy.minRange) score -= 20;
    if (!advance || score > advance.score) advance = { tile, score };
  }
  return { moveTo: advance.tile, attack: null, reach };
};

/* Boss special: slam when two or more heroes stand adjacent. */
ET.enemyWantsSlam = function enemyWantsSlam(state, enemy) {
  if (enemy.cls !== 'warlord' || enemy.cooldown > 0) return false;
  const adjacent = ET.plusArea(enemy.x, enemy.y)
    .map((t) => ET.unitAt(state, t.x, t.y))
    .filter((u) => u && u.side === 'hero');
  return adjacent.length >= 2;
};
