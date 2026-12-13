'use strict';
/* Mouse + keyboard input: select, move, attack, abilities, end turn. */
ET.canvasPoint = function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (ET.W / rect.width),
    y: (event.clientY - rect.top) * (ET.H / rect.height),
  };
};
ET.tileFromPoint = function tileFromPoint(point) {
  const x = Math.floor((point.x - ET.BOARD_X) / ET.TILE);
  const y = Math.floor((point.y - ET.BOARD_Y) / ET.TILE);
  if (x < 0 || y < 0 || x >= ET.COLS || y >= ET.ROWS) return null;
  return { x, y };
};

ET.handleButton = function handleButton(state, id) {
  ET.audio.play('click');
  if (id === 'mute') { ET.audio.muted = !ET.audio.muted; return; }
  if (id === 'start') { ET.startBattle(state, 0); return; }
  if (id === 'nextmap') { ET.startBattle(state, state.mapIndex + 1); return; }
  if (id === 'restart') {
    if (state.screen === 'victory' && state.mapIndex >= 2) ET.startBattle(state, 0, true);
    else ET.startBattle(state, state.mapIndex);
    return;
  }
  if (state.screen !== 'battle' || state.phase !== 'player' || state.busy) return;
  if (id === 'endturn') ET.endPlayerTurn(state);
  else if (id === 'wait' && state.selected) ET.waitUnit(state, state.selected);
  else if (id === 'ability' && state.selected) ET.armAbility(state, state.selected);
  else if (id.startsWith('hero:')) {
    const u = state.units.find((unit) => unit.id === Number(id.slice(5)));
    if (u && !u.dead) ET.selectUnit(state, u);
  }
};

ET.handleBoardClick = function handleBoardClick(state, tile) {
  if (state.screen !== 'battle' || state.phase !== 'player' || state.busy || !tile) return;
  const clicked = ET.unitAt(state, tile.x, tile.y);
  const sel = state.selected;
  if (state.abilityMode && sel) {
    if (ET.tryAbilityAt(state, sel, tile)) return;
    state.abilityMode = null;
    ET.refreshHighlights(state);
    return;
  }
  if (clicked && clicked.side === 'hero') { ET.selectUnit(state, clicked); return; }
  if (!sel || sel.side !== 'hero') return;
  if (clicked && clicked.side === 'enemy' && !sel.acted &&
      ET.canStrike(state, sel, clicked.x, clicked.y)) {
    ET.resolveAttack(state, sel, clicked);
    sel.acted = true;
    ET.afterHeroAction(state, sel);
    return;
  }
  if (!sel.moved && !clicked && state.reach && state.reach.has(ET.key(tile.x, tile.y)) &&
      !(tile.x === sel.x && tile.y === sel.y)) {
    const path = ET.pathTo(state.reach, tile.x, tile.y);
    ET.audio.play('move');
    ET.animateMove(state, sel, path, () => {
      sel.moved = true;
      ET.refreshHighlights(state);
      if (sel.acted) ET.afterHeroAction(state, sel);
    });
    return;
  }
  ET.selectUnit(state, null);
};

ET.bindInput = function bindInput(canvas, state) {
  canvas.addEventListener('mousemove', (event) => {
    state.mouse = ET.canvasPoint(canvas, event);
    state.hover = ET.tileFromPoint(state.mouse);
  });
  canvas.addEventListener('click', (event) => {
    ET.audio.ensure(true);
    const point = ET.canvasPoint(canvas, event);
    state.mouse = point;
    for (let i = state.buttons.length - 1; i >= 0; i--) {
      const b = state.buttons[i];
      if (!b.disabled && point.x >= b.x && point.x <= b.x + b.w &&
          point.y >= b.y && point.y <= b.y + b.h) {
        ET.handleButton(state, b.id);
        return;
      }
    }
    ET.handleBoardClick(state, ET.tileFromPoint(point));
  });
  window.addEventListener('keydown', (event) => {
    ET.audio.ensure(true);
    const key = event.key.toLowerCase();
    if (key === 'm') { ET.audio.muted = !ET.audio.muted; return; }
    if (state.screen === 'title' && (key === 'enter' || key === ' ')) {
      event.preventDefault(); ET.startBattle(state, 0); return;
    }
    if (state.screen !== 'battle') return;
    if (key === 'tab') { event.preventDefault(); ET.cycleHero(state); }
    else if (key === ' ' || key === 'e') {
      event.preventDefault();
      if (state.phase === 'player' && !state.busy) ET.endPlayerTurn(state);
    } else if (key === 'escape') {
      state.abilityMode = null;
      ET.selectUnit(state, null);
    } else if (key === '1' && state.selected) ET.armAbility(state, state.selected);
    else if (key === 'w' && state.selected) ET.waitUnit(state, state.selected);
    else if (key === 'r') ET.startBattle(state, state.mapIndex);
  });
};
