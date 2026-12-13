'use strict';
/* Emberfall Tactics — global namespace, layout constants, seeded RNG. */
const ET = {};
ET.W = 1280; ET.H = 800;
ET.COLS = 12; ET.ROWS = 9; ET.TILE = 64;
ET.BOARD_X = 18; ET.BOARD_Y = 84;
ET.PANEL_X = 806; ET.PANEL_W = 456;
ET.COLORS = {
  ink: '#f3e9d2', dim: '#b8a888', gold: '#e8b64c', goldDark: '#9a742a',
  panel: '#241c14', panelEdge: '#57432a', parchment: '#efe0bd',
  hero: '#3f8fe0', enemy: '#e0524a', move: 'rgba(64,150,255,0.42)',
  attack: 'rgba(240,70,55,0.45)', heal: 'rgba(90,220,140,0.45)',
};
ET.tileCenterX = (x) => ET.BOARD_X + x * ET.TILE + ET.TILE / 2;
ET.tileCenterY = (y) => ET.BOARD_Y + y * ET.TILE + ET.TILE / 2;
ET.clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
ET.manhattan = (ax, ay, bx, by) => Math.abs(ax - bx) + Math.abs(ay - by);
ET.key = (x, y) => x + ',' + y;

/* Deterministic RNG so staged screenshots and replays are stable. */
ET.makeRng = function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function nextRandom() {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
/* Stable per-tile hash for procedural decoration (grass tufts, stones). */
ET.tileHash = function tileHash(x, y, salt) {
  let h = (x * 374761393 + y * 668265263 + (salt || 0) * 974634211) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
ET.roundRectPath = function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};
