'use strict';
/* Dijkstra movement ranges over terrain costs; units block their tiles. */
ET.unitAt = function unitAt(state, x, y) {
  return state.units.find((u) => !u.dead && u.x === x && u.y === y) || null;
};
ET.livingUnits = (state, side) =>
  state.units.filter((u) => !u.dead && (!side || u.side === side));

/* Returns Map key -> {x, y, cost, prev} for every tile the unit can reach. */
ET.reachableTiles = function reachableTiles(state, unit) {
  const dist = new Map();
  const start = { x: unit.x, y: unit.y, cost: 0, prev: null };
  dist.set(ET.key(unit.x, unit.y), start);
  const queue = [start];
  while (queue.length) {
    queue.sort((a, b) => a.cost - b.cost);
    const cur = queue.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cur.x + dx, ny = cur.y + dy;
      const terr = ET.terrainAt(state, nx, ny);
      if (!terr || terr.blocks) continue;
      const occupant = ET.unitAt(state, nx, ny);
      if (occupant && occupant.id !== unit.id) continue;
      const cost = cur.cost + terr.moveCost;
      if (cost > unit.mov) continue;
      const k = ET.key(nx, ny);
      if (!dist.has(k) || dist.get(k).cost > cost) {
        const node = { x: nx, y: ny, cost, prev: cur };
        dist.set(k, node);
        queue.push(node);
      }
    }
  }
  return dist;
};
ET.pathTo = function pathTo(reach, x, y) {
  let node = reach.get(ET.key(x, y));
  if (!node) return null;
  const path = [];
  while (node) { path.unshift({ x: node.x, y: node.y }); node = node.prev; }
  return path;
};
/* Tiles the unit could attack from its current position (red overlay). */
ET.attackTilesFrom = function attackTilesFrom(state, unit, ox, oy) {
  const tiles = [];
  const range = unit.range + (ET.isHill(state, ox, oy) ? 1 : 0);
  for (let y = 0; y < ET.ROWS; y++) for (let x = 0; x < ET.COLS; x++) {
    const d = ET.manhattan(ox, oy, x, y);
    if (d >= unit.minRange && d <= range) tiles.push({ x, y });
  }
  return tiles;
};
/* Union of attack tiles from every reachable tile: the full threat zone. */
ET.threatTiles = function threatTiles(state, unit, reach) {
  const seen = new Map();
  for (const node of reach.values()) {
    for (const t of ET.attackTilesFrom(state, unit, node.x, node.y)) {
      seen.set(ET.key(t.x, t.y), t);
    }
  }
  return [...seen.values()];
};
