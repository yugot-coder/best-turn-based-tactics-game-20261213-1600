'use strict';
/* Board rendering: procedural terrain tiles, highlights, path preview. */
ET.drawGrassTile = function drawGrassTile(ctx, x, y, px, py, T) {
  ctx.fillStyle = (x + y) % 2 ? '#5d8a43' : '#67954b';
  ctx.fillRect(px, py, T, T);
  ctx.strokeStyle = 'rgba(46,74,32,0.55)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 5; i++) {
    const gx = px + 6 + ET.tileHash(x, y, i) * (T - 12);
    const gy = py + 10 + ET.tileHash(x, y, i + 9) * (T - 16);
    ctx.beginPath();
    ctx.moveTo(gx, gy); ctx.lineTo(gx - 2.5, gy - 6);
    ctx.moveTo(gx + 3, gy); ctx.lineTo(gx + 5, gy - 7);
    ctx.stroke();
  }
  if (ET.tileHash(x, y, 31) > 0.78) {
    ctx.fillStyle = '#f2d06b';
    ctx.beginPath();
    ctx.arc(px + 12 + ET.tileHash(x, y, 32) * 40, py + 14 + ET.tileHash(x, y, 33) * 36, 2.6, 0, 7);
    ctx.fill();
  }
};
ET.drawForestTile = function drawForestTile(ctx, x, y, px, py, T) {
  ET.drawGrassTile(ctx, x, y, px, py, T);
  ctx.fillStyle = 'rgba(30,58,30,0.35)';
  ctx.fillRect(px, py, T, T);
  const pines = [[0.30, 0.62, 1.0], [0.62, 0.48, 1.25], [0.82, 0.74, 0.85]];
  for (const [fx, fy, s] of pines) {
    const cx = px + fx * T, base = py + fy * T + 12 * s;
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath(); ctx.ellipse(cx + 3, base, 13 * s, 4.5 * s, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#5a4028';
    ctx.fillRect(cx - 2.5 * s, base - 9 * s, 5 * s, 9 * s);
    for (let tier = 0; tier < 3; tier++) {
      const w = (17 - tier * 4.5) * s, ty = base - 8 * s - tier * 11 * s;
      ctx.fillStyle = ['#2e5d33', '#35703c', '#3f8447'][tier];
      ctx.beginPath();
      ctx.moveTo(cx - w, ty); ctx.lineTo(cx + w, ty); ctx.lineTo(cx, ty - 17 * s);
      ctx.closePath(); ctx.fill();
    }
  }
};
ET.drawRiverTile = function drawRiverTile(ctx, x, y, px, py, T, time) {
  const grad = ctx.createLinearGradient(px, py, px + T, py);
  grad.addColorStop(0, '#2e6da8'); grad.addColorStop(0.5, '#3d86c4'); grad.addColorStop(1, '#2e6da8');
  ctx.fillStyle = grad;
  ctx.fillRect(px, py, T, T);
  ctx.strokeStyle = 'rgba(210,238,255,0.65)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const wy = py + 14 + i * 18 + Math.sin(time * 2 + x + i * 2) * 2;
    ctx.beginPath();
    ctx.moveTo(px + 8, wy);
    ctx.quadraticCurveTo(px + T / 2, wy - 5, px + T - 8, wy);
    ctx.stroke();
  }
  ctx.fillStyle = '#c9b489';
  ctx.fillRect(px, py, 4, T); ctx.fillRect(px + T - 4, py, 4, T);
};
ET.drawBridgeTile = function drawBridgeTile(ctx, x, y, px, py, T, time) {
  ET.drawRiverTile(ctx, x, y, px, py, T, time);
  ctx.fillStyle = '#8a6a42';
  ctx.fillRect(px, py + 8, T, T - 16);
  ctx.strokeStyle = '#6b4f2e'; ctx.lineWidth = 2;
  for (let i = 0; i <= 4; i++) {
    ctx.beginPath(); ctx.moveTo(px + i * (T / 4), py + 8); ctx.lineTo(px + i * (T / 4), py + T - 8); ctx.stroke();
  }
  ctx.fillStyle = '#77572f';
  ctx.fillRect(px, py + 4, T, 6); ctx.fillRect(px, py + T - 10, T, 6);
  ctx.fillStyle = '#5a4028';
  for (const bx of [6, T - 12]) { ctx.fillRect(px + bx, py + 2, 6, 12); ctx.fillRect(px + bx, py + T - 14, 6, 12); }
};
ET.drawRuinsTile = function drawRuinsTile(ctx, x, y, px, py, T) {
  ctx.fillStyle = (x + y) % 2 ? '#8d8574' : '#978e7a';
  ctx.fillRect(px, py, T, T);
  ctx.strokeStyle = 'rgba(70,64,52,0.6)'; ctx.lineWidth = 1.5;
  ctx.strokeRect(px + 4, py + 4, T - 8, T - 8);
  ctx.beginPath(); ctx.moveTo(px + 4, py + T / 2); ctx.lineTo(px + T - 4, py + T / 2); ctx.stroke();
  const pillar = (cx, h, broken) => {
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath(); ctx.ellipse(cx + 3, py + T - 8, 11, 4, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#cfc6ae';
    ctx.fillRect(cx - 7, py + T - 8 - h, 14, h);
    ctx.fillStyle = '#b8ae94';
    ctx.fillRect(cx - 7, py + T - 8 - h, 4, h);
    if (broken) {
      ctx.fillStyle = '#978e7a';
      ctx.beginPath();
      ctx.moveTo(cx - 7, py + T - 8 - h); ctx.lineTo(cx + 1, py + T - 16 - h);
      ctx.lineTo(cx + 7, py + T - 8 - h); ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = '#e2d9c2';
      ctx.fillRect(cx - 9, py + T - 14 - h, 18, 6);
    }
  };
  pillar(px + 18, 34, false);
  pillar(px + T - 16, 20, true);
  ctx.fillStyle = '#a89d84';
  ctx.save();
  ctx.translate(px + T / 2, py + T - 14); ctx.rotate(0.5);
  ctx.fillRect(-13, -4, 26, 8);
  ctx.restore();
};
ET.drawHillTile = function drawHillTile(ctx, x, y, px, py, T) {
  ET.drawGrassTile(ctx, x, y, px, py, T);
  const grad = ctx.createRadialGradient(px + T / 2, py + T * 0.42, 6, px + T / 2, py + T * 0.55, T * 0.62);
  grad.addColorStop(0, '#a8a06a'); grad.addColorStop(0.7, '#8a9455'); grad.addColorStop(1, 'rgba(110,140,70,0)');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.ellipse(px + T / 2, py + T * 0.55, T * 0.48, T * 0.4, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(90,96,52,0.8)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(px + T / 2, py + T * 0.55, T * 0.34, T * 0.27, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  ctx.fillStyle = '#9a958a';
  for (const [fx, fy, r] of [[0.24, 0.72, 6], [0.78, 0.66, 5], [0.62, 0.82, 4]]) {
    ctx.beginPath(); ctx.arc(px + fx * T, py + fy * T, r, 0, 7); ctx.fill();
    ctx.fillStyle = '#b5b0a4';
    ctx.beginPath(); ctx.arc(px + fx * T - 1.5, py + fy * T - 1.5, r * 0.55, 0, 7); ctx.fill();
    ctx.fillStyle = '#9a958a';
  }
};
ET.drawRoadTile = function drawRoadTile(ctx, x, y, px, py, T) {
  ET.drawGrassTile(ctx, x, y, px, py, T);
  ctx.fillStyle = '#b99a68';
  ctx.fillRect(px, py + 14, T, T - 28);
  ctx.fillStyle = '#c7aa76';
  ctx.fillRect(px, py + 20, T, T - 40);
  ctx.fillStyle = 'rgba(120,92,54,0.7)';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(px + 8 + ET.tileHash(x, y, i + 50) * (T - 16), py + 22 + ET.tileHash(x, y, i + 60) * (T - 44), 2.4, 0, 7);
    ctx.fill();
  }
};
ET.drawTerrainTile = function drawTerrainTile(ctx, state, x, y, time) {
  const px = ET.BOARD_X + x * ET.TILE, py = ET.BOARD_Y + y * ET.TILE, T = ET.TILE;
  switch (state.grid[y][x]) {
    case 'F': ET.drawForestTile(ctx, x, y, px, py, T); break;
    case '~': ET.drawRiverTile(ctx, x, y, px, py, T, time); break;
    case '=': ET.drawBridgeTile(ctx, x, y, px, py, T, time); break;
    case 'R': ET.drawRuinsTile(ctx, x, y, px, py, T); break;
    case '^': ET.drawHillTile(ctx, x, y, px, py, T); break;
    case 'r': ET.drawRoadTile(ctx, x, y, px, py, T); break;
    default: ET.drawGrassTile(ctx, x, y, px, py, T);
  }
  ctx.strokeStyle = 'rgba(30,40,22,0.28)';
  ctx.lineWidth = 1;
  ctx.strokeRect(px + 0.5, py + 0.5, T - 1, T - 1);
};

ET.highlightTile = function highlightTile(ctx, x, y, fill, edge) {
  const px = ET.BOARD_X + x * ET.TILE, py = ET.BOARD_Y + y * ET.TILE;
  ctx.fillStyle = fill;
  ctx.fillRect(px + 2, py + 2, ET.TILE - 4, ET.TILE - 4);
  ctx.strokeStyle = edge; ctx.lineWidth = 2;
  ctx.strokeRect(px + 2.5, py + 2.5, ET.TILE - 5, ET.TILE - 5);
};

ET.drawBoard = function drawBoard(ctx, state, time) {
  /* wooden frame */
  ctx.fillStyle = '#3a2a1a';
  ET.roundRectPath(ctx, ET.BOARD_X - 8, ET.BOARD_Y - 8, ET.COLS * ET.TILE + 16, ET.ROWS * ET.TILE + 16, 10);
  ctx.fill();
  ctx.strokeStyle = '#6b4f2e'; ctx.lineWidth = 2; ctx.stroke();
  for (let y = 0; y < ET.ROWS; y++)
    for (let x = 0; x < ET.COLS; x++) ET.drawTerrainTile(ctx, state, x, y, time);

  const sel = state.selected;
  if (sel && !sel.dead && state.phase === 'player') {
    if (state.abilityMode) {
      const tiles = state.abilityMode === 'area'
        ? ET.abilityTargetTiles(state, sel)
        : ET.abilityTargetTiles(state, sel);
      for (const t of tiles) ET.highlightTile(ctx, t.x, t.y, 'rgba(255,150,50,0.20)', 'rgba(255,190,90,0.75)');
      if (state.hover && tiles.some((t) => t.x === state.hover.x && t.y === state.hover.y)) {
        const area = state.abilityMode === 'area' ? ET.plusArea(state.hover.x, state.hover.y) : [state.hover];
        for (const t of area) ET.highlightTile(ctx, t.x, t.y, 'rgba(255,90,40,0.55)', '#ffd34d');
      }
    } else {
      if (!sel.moved && state.reach) {
        for (const node of state.reach.values()) {
          if (node.x === sel.x && node.y === sel.y) continue;
          ET.highlightTile(ctx, node.x, node.y, ET.COLORS.move, 'rgba(160,205,255,0.9)');
        }
      }
      if (!sel.acted && state.threat) {
        for (const t of state.threat) {
          const u = ET.unitAt(state, t.x, t.y);
          if (u && u.side === 'enemy')
            ET.highlightTile(ctx, t.x, t.y, ET.COLORS.attack, '#ff8a7a');
          else if (!state.reach || !state.reach.has(ET.key(t.x, t.y)))
            ET.highlightTile(ctx, t.x, t.y, 'rgba(240,70,55,0.16)', 'rgba(255,138,122,0.35)');
        }
      }
      /* path preview dots to hovered reachable tile */
      if (state.hover && state.reach && !sel.moved) {
        const path = ET.pathTo(state.reach, state.hover.x, state.hover.y);
        if (path && path.length > 1) {
          ctx.fillStyle = '#ffffff';
          for (const step of path.slice(1)) {
            ctx.beginPath();
            ctx.arc(ET.tileCenterX(step.x), ET.tileCenterY(step.y), 5, 0, 7);
            ctx.fill();
            ctx.strokeStyle = '#2e6da8'; ctx.lineWidth = 2; ctx.stroke();
          }
        }
      }
    }
    /* selected ring */
    const pulse = 3 + Math.sin(time * 5) * 1.6;
    ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(sel.px, sel.py + 22, 26 + pulse, 10 + pulse * 0.4, 0, 0, 7);
    ctx.stroke();
  }
  if (state.abilityFx) {
    for (const t of state.abilityFx.tiles)
      ET.highlightTile(ctx, t.x, t.y, 'rgba(255,110,40,0.5)', '#ffd34d');
  }
  if (state.hover && state.screen === 'battle') {
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2.5;
    ctx.strokeRect(ET.BOARD_X + state.hover.x * ET.TILE + 1.5,
      ET.BOARD_Y + state.hover.y * ET.TILE + 1.5, ET.TILE - 3, ET.TILE - 3);
  }
};

/* Which tiles an armed ability may target. */
ET.abilityTargetTiles = function abilityTargetTiles(state, unit) {
  const tiles = [];
  const reach = unit.cls === 'knight' ? 0 : unit.cls === 'rogue' || unit.cls === 'cleric' ? (unit.cls === 'rogue' ? 1 : 3) : 4;
  for (let y = 0; y < ET.ROWS; y++) for (let x = 0; x < ET.COLS; x++) {
    const d = ET.manhattan(unit.x, unit.y, x, y);
    if (unit.cls === 'knight') { if (d === 1) tiles.push({ x, y }); }
    else if (d >= 1 && d <= reach) tiles.push({ x, y });
  }
  return tiles;
};
