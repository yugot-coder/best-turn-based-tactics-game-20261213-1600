'use strict';
/* HUD: turn-order bar, objective, unit card, forecast, log, overlays. */
ET.panelBox = function panelBox(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill || 'rgba(36,28,20,0.94)';
  ET.roundRectPath(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = ET.COLORS.panelEdge; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(232,182,76,0.35)'; ctx.lineWidth = 1;
  ET.roundRectPath(ctx, x + 4, y + 4, w - 8, h - 8, 7); ctx.stroke();
};
ET.drawButton = function drawButton(ctx, state, id, x, y, w, h, label, opts) {
  const o = opts || {};
  state.buttons.push({ id, x, y, w, h, disabled: !!o.disabled });
  const hovered = state.mouse && state.mouse.x >= x && state.mouse.x <= x + w &&
    state.mouse.y >= y && state.mouse.y <= y + h;
  ctx.fillStyle = o.disabled ? '#4a4034' : o.primary ? (hovered ? '#c98a2e' : '#a8741f') : (hovered ? '#57432a' : '#3d2f1f');
  ET.roundRectPath(ctx, x, y, w, h, 8); ctx.fill();
  ctx.strokeStyle = o.disabled ? '#5e5344' : ET.COLORS.gold; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = o.disabled ? '#9a8c74' : '#fff3d6';
  ctx.font = 'bold ' + (o.fontSize || 17) + 'px Arial';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  ctx.textBaseline = 'alphabetic';
};

/* Top bar: title, initiative chips in speed order, round + phase. */
ET.drawTopBar = function drawTopBar(ctx, state, time) {
  ctx.fillStyle = '#1d150e';
  ctx.fillRect(0, 0, ET.W, 72);
  ctx.fillStyle = ET.COLORS.gold;
  ctx.fillRect(0, 70, ET.W, 2);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 23px Georgia, serif';
  ctx.fillText('⚔ EMBERFALL TACTICS', 18, 32);
  ctx.fillStyle = ET.COLORS.dim;
  ctx.font = 'italic 14.5px Georgia, serif';
  ctx.fillText(ET.MAPS[state.mapIndex].name, 20, 56);
  /* initiative order */
  const order = ET.livingUnits(state).slice().sort((a, b) => b.spd - a.spd || a.id - b.id);
  ctx.fillStyle = ET.COLORS.dim;
  ctx.font = 'bold 12px Arial';
  ctx.fillText('TURN ORDER ▸', 374, 20);
  let cx = 374;
  for (const u of order) {
    const c = ET.CLASSES[u.cls];
    const activeSide = state.phase === 'player' ? 'hero' : 'enemy';
    const done = u.side === 'hero' && u.acted && u.moved;
    ctx.globalAlpha = done ? 0.4 : 1;
    ctx.fillStyle = c.color;
    ET.roundRectPath(ctx, cx, 26, 42, 40, 7); ctx.fill();
    ctx.strokeStyle = u.side === activeSide ? '#ffd34d' : (u.side === 'hero' ? '#57b6ff' : '#ff6b5e');
    ctx.lineWidth = u.side === activeSide ? 3 : 2;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 17px Arial'; ctx.textAlign = 'center';
    ctx.fillText(u.name[0], cx + 21, 47);
    ctx.font = 'bold 10.5px Arial';
    ctx.fillText('SPD ' + u.spd, cx + 21, 61);
    ctx.globalAlpha = 1;
    cx += 47;
  }
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 21px Arial';
  ctx.fillText('ROUND ' + state.round, 1130, 34);
  ctx.fillStyle = state.phase === 'player' ? '#7fe8a8' : '#ff8a7a';
  ctx.font = 'bold 18px Arial';
  ctx.fillText(state.screen === 'battle'
    ? (state.phase === 'player' ? '● PLAYER PHASE' : '● ENEMY PHASE') : '', 1130, 58);
  ET.drawButton(ctx, state, 'mute', 1150, 14, 112, 44,
    ET.audio.muted ? '🔇 MUTED' : '🔊 SOUND', { fontSize: 15 });
};

ET.statLine = function statLine(ctx, x, y, label, value) {
  ctx.textAlign = 'left';
  ctx.fillStyle = ET.COLORS.dim; ctx.font = 'bold 13.5px Arial';
  ctx.fillText(label, x, y);
  ctx.fillStyle = ET.COLORS.ink; ctx.font = 'bold 16px Arial';
  ctx.fillText(String(value), x + 52, y);
};

ET.drawSidePanel = function drawSidePanel(ctx, state, time) {
  const x = ET.PANEL_X, w = ET.PANEL_W;
  /* objective */
  ET.panelBox(ctx, x, 84, w, 86);
  ctx.textAlign = 'left';
  ctx.fillStyle = ET.COLORS.gold; ctx.font = 'bold 14px Arial';
  ctx.fillText('★ OBJECTIVE', x + 18, 110);
  ctx.fillStyle = '#fff3d6'; ctx.font = 'bold 23px Georgia, serif';
  ctx.fillText(ET.MAPS[state.mapIndex].objective, x + 18, 140);
  const foes = ET.livingUnits(state, 'enemy').length;
  const heroesAlive = ET.livingUnits(state, 'hero').length;
  ctx.fillStyle = ET.COLORS.dim; ctx.font = '15px Arial';
  ctx.fillText('Enemies left: ' + foes + '    Heroes standing: ' + heroesAlive + '/5', x + 18, 162);

  /* selected / hovered unit card */
  const u = state.selected || (state.hover && ET.unitAt(state, state.hover.x, state.hover.y));
  ET.panelBox(ctx, x, 182, w, 196);
  if (u) {
    const c = ET.CLASSES[u.cls];
    ctx.fillStyle = c.color;
    ET.roundRectPath(ctx, x + 16, 198, 74, 96, 9); ctx.fill();
    ctx.strokeStyle = u.side === 'hero' ? '#57b6ff' : '#ff6b5e'; ctx.lineWidth = 3; ctx.stroke();
    const ghost = Object.assign({}, u, { px: x + 53, py: 252, flash: 0, acted: false, moved: false, hideLabel: true, burn: 0, stun: 0 });
    ET.drawUnitSprite(ctx, ghost, time);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fff3d6'; ctx.font = 'bold 23px Georgia, serif';
    ctx.fillText(u.name, x + 106, 222);
    ctx.fillStyle = c.trim; ctx.font = 'bold 16px Arial';
    ctx.fillText(c.label.toUpperCase() + (c.boss ? '  ★ BOSS' : '') + (u.side === 'hero' ? '' : '  · ENEMY'), x + 106, 246);
    /* hp bar */
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ET.roundRectPath(ctx, x + 106, 256, 320, 20, 5); ctx.fill();
    const frac = Math.max(0, u.hp / u.maxHp);
    ctx.fillStyle = frac > 0.5 ? '#5fd35f' : frac > 0.25 ? '#f2c94c' : '#e0524a';
    if (frac > 0) { ET.roundRectPath(ctx, x + 108, 258, 316 * frac, 16, 4); ctx.fill(); }
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 14.5px Arial'; ctx.textAlign = 'center';
    ctx.fillText('HP ' + u.hp + ' / ' + u.maxHp, x + 266, 271);
    ctx.textAlign = 'left';
    ET.statLine(ctx, x + 106, 302, 'ATK', u.atk);
    ET.statLine(ctx, x + 196, 302, 'DEF', u.def);
    ET.statLine(ctx, x + 286, 302, 'MOV', u.mov);
    ET.statLine(ctx, x + 106, 330, 'RNG', u.minRange === u.range ? u.range : u.minRange + '–' + ET.effectiveRange(state, u));
    ET.statLine(ctx, x + 196, 330, 'SPD', u.spd);
    const terr = ET.terrainAt(state, u.x, u.y);
    ctx.fillStyle = ET.COLORS.dim; ctx.font = '14.5px Arial';
    ctx.fillText('On: ' + terr.name + (terr.cover ? ' (+' + terr.cover + '% evade)' : ''), x + 286, 330);
    ctx.fillStyle = u.side === 'hero' ? '#7fe8a8' : '#ff8a7a';
    ctx.font = 'bold 14.5px Arial';
    const status = [];
    if (u.burn > 0) status.push('BURNING ' + u.burn);
    if (u.stun > 0) status.push('STUNNED');
    if (u.side === 'hero') status.push(u.moved ? 'moved ✓' : 'can move', u.acted ? 'acted ✓' : 'can act');
    ctx.fillText(status.join('   ·   '), x + 18, 362);
  } else {
    ctx.fillStyle = ET.COLORS.dim; ctx.font = '17px Arial'; ctx.textAlign = 'left';
    ctx.fillText('Select a hero to see move + attack range.', x + 18, 230);
    ctx.fillText('Blue tiles = movement.  Red = attack range.', x + 18, 258);
  }

  /* action buttons */
  const sel = state.selected;
  const ability = sel && ET.CLASSES[sel.cls].ability;
  const canAbility = sel && sel.side === 'hero' && !sel.acted && sel.cooldown === 0 && state.phase === 'player';
  ET.drawButton(ctx, state, 'ability', x, 390, 296, 54,
    ability ? '✦ ' + ability.name + (sel.cooldown > 0 ? '  (CD ' + sel.cooldown + ')' : '  [1]')
      : '✦ Ability [1]',
    { disabled: !canAbility, primary: !!state.abilityMode, fontSize: 19 });
  ET.drawButton(ctx, state, 'wait', x + 308, 390, 148, 54, 'Wait', {
    disabled: !(sel && sel.side === 'hero' && state.phase === 'player' && !(sel.moved && sel.acted)),
    fontSize: 18,
  });
  if (ability) {
    ctx.fillStyle = ET.COLORS.dim; ctx.font = '14.5px Arial'; ctx.textAlign = 'left';
    ctx.fillText(ability.desc, x + 4, 464);
  }
  ET.drawButton(ctx, state, 'endturn', x, 476, w, 56,
    state.phase === 'player' ? '▶  END TURN  [Space]' : '… ENEMY IS MOVING …',
    { disabled: state.phase !== 'player' || state.screen !== 'battle', primary: true, fontSize: 21 });

  /* forecast or terrain help */
  ET.panelBox(ctx, x, 544, w, 118);
  const fc = ET.currentForecast(state);
  ctx.textAlign = 'left';
  if (state.abilityMode && state.selected) {
    const ab = ET.CLASSES[state.selected.cls].ability;
    ctx.fillStyle = ET.COLORS.gold; ctx.font = 'bold 14px Arial';
    ctx.fillText('✦ ABILITY TARGETING', x + 18, 570);
    ctx.fillStyle = '#fff3d6'; ctx.font = 'bold 21px Arial';
    ctx.fillText(state.selected.name + ' casts ' + ab.name, x + 18, 600);
    ctx.fillStyle = '#ffd34d'; ctx.font = 'bold 16.5px Arial';
    ctx.fillText(ab.desc, x + 18, 628);
    ctx.fillStyle = ET.COLORS.dim; ctx.font = '15.5px Arial';
    ctx.fillText('Orange tiles = target area. Click to unleash, Esc to cancel.', x + 18, 652);
  } else if (fc) {
    ctx.fillStyle = ET.COLORS.gold; ctx.font = 'bold 14px Arial';
    ctx.fillText('⚔ DAMAGE FORECAST', x + 18, 570);
    ctx.fillStyle = '#fff3d6'; ctx.font = 'bold 19px Arial';
    ctx.fillText(fc.attacker.name + '  →  ' + fc.defender.name, x + 18, 598);
    ctx.font = 'bold 17px Arial';
    ctx.fillStyle = '#ffd34d';
    ctx.fillText('Hit ' + fc.f.hit + '%    Damage ' + fc.f.dmg +
      (fc.f.lethal ? '    ★ LETHAL' : ''), x + 18, 626);
    ctx.fillStyle = ET.COLORS.dim; ctx.font = '15.5px Arial';
    ctx.fillText(fc.f.counter
      ? 'Counter: ' + fc.f.counter.hit + '% for ' + fc.f.counter.dmg + ' dmg'
      : 'No counterattack possible', x + 18, 650);
  } else {
    ctx.fillStyle = ET.COLORS.gold; ctx.font = 'bold 14px Arial';
    ctx.fillText('TERRAIN', x + 18, 570);
    const hov = state.hover;
    const terr = hov && ET.terrainAt(state, hov.x, hov.y);
    ctx.fillStyle = '#fff3d6'; ctx.font = 'bold 19px Arial';
    ctx.fillText(terr ? terr.name : 'Hover a tile', x + 18, 598);
    ctx.fillStyle = ET.COLORS.dim; ctx.font = '15.5px Arial';
    ctx.fillText(terr ? terr.blurb : 'Forest and ruins grant evade; hills extend range.', x + 18, 626);
    ctx.fillText('Click hero → blue tile moves → red enemy attacks.', x + 18, 650);
  }

  /* battle log */
  ET.panelBox(ctx, x, 674, w, 110);
  ctx.fillStyle = ET.COLORS.gold; ctx.font = 'bold 13px Arial'; ctx.textAlign = 'left';
  ctx.fillText('BATTLE LOG', x + 18, 696);
  ctx.font = '14.5px Arial';
  state.log.slice(0, 4).forEach((line, i) => {
    ctx.fillStyle = i === 0 ? ET.COLORS.ink : ET.COLORS.dim;
    ctx.fillText('• ' + line, x + 18, 720 + i * 17);
  });
};

/* Forecast for the hovered enemy (or a staged override). */
ET.currentForecast = function currentForecast(state) {
  if (state.forecastOverride) {
    const { attacker, defender } = state.forecastOverride;
    return { attacker, defender, f: ET.forecast(state, attacker, defender) };
  }
  const sel = state.selected;
  if (!sel || sel.side !== 'hero' || sel.acted || !state.hover || state.abilityMode) return null;
  const target = ET.unitAt(state, state.hover.x, state.hover.y);
  if (!target || target.side !== 'enemy') return null;
  if (!ET.canStrike(state, sel, target.x, target.y)) return null;
  return { attacker: sel, defender: target, f: ET.forecast(state, sel, target) };
};

/* Bottom party strip: five hero cards + controls hint. */
ET.drawPartyStrip = function drawPartyStrip(ctx, state, time) {
  const y = 668;
  const heroes = state.units.filter((u) => u.side === 'hero');
  heroes.forEach((u, i) => {
    const x = 18 + i * 128;
    const c = ET.CLASSES[u.cls];
    ctx.globalAlpha = u.dead ? 0.45 : 1;
    ET.panelBox(ctx, x, y, 120, 116, state.selected === u ? 'rgba(74,56,28,0.97)' : undefined);
    if (state.selected === u) {
      ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 3;
      ET.roundRectPath(ctx, x, y, 120, 116, 10); ctx.stroke();
    }
    ctx.fillStyle = c.color;
    ET.roundRectPath(ctx, x + 8, y + 8, 40, 40, 7); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 20px Arial'; ctx.textAlign = 'center';
    ctx.fillText(u.name[0], x + 28, y + 36);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fff3d6'; ctx.font = 'bold 15.5px Arial';
    ctx.fillText(u.name, x + 54, y + 26);
    ctx.fillStyle = c.trim; ctx.font = 'bold 12px Arial';
    ctx.fillText(c.label.toUpperCase(), x + 54, y + 43);
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ET.roundRectPath(ctx, x + 10, y + 56, 100, 13, 4); ctx.fill();
    const frac = Math.max(0, u.hp / u.maxHp);
    ctx.fillStyle = frac > 0.5 ? '#5fd35f' : frac > 0.25 ? '#f2c94c' : '#e0524a';
    if (frac > 0) { ET.roundRectPath(ctx, x + 11, y + 57.5, 98 * frac, 10, 3); ctx.fill(); }
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 11.5px Arial'; ctx.textAlign = 'center';
    ctx.fillText(u.dead ? 'FALLEN' : u.hp + '/' + u.maxHp, x + 60, y + 66.5);
    ctx.fillStyle = ET.COLORS.dim; ctx.font = '12.5px Arial';
    ctx.fillText(u.dead ? '—' : (u.moved && u.acted ? 'done ✓' : 'ready') +
      (c.ability && u.cooldown > 0 ? ' · CD ' + u.cooldown : ''), x + 60, y + 90);
    ctx.fillStyle = ET.COLORS.gold; ctx.font = 'bold 12px Arial';
    ctx.fillText(c.ability ? c.ability.name : '', x + 60, y + 107);
    ctx.globalAlpha = 1;
    state.buttons.push({ id: 'hero:' + u.id, x, y, w: 120, h: 116, disabled: u.dead });
  });
  ctx.textAlign = 'left';
  ctx.fillStyle = ET.COLORS.dim; ctx.font = '12.5px Arial';
  ctx.fillText('Click: select/move/attack', 668, y + 30);
  ctx.fillText('Tab: hero · 1: ability', 668, y + 54);
  ctx.fillText('Space: end · Esc: cancel', 668, y + 78);
  ctx.fillText('M: mute · R: restart', 668, y + 102);
};

/* Title / deploy screen: story, roster cards, start button. */
ET.drawTitleScreen = function drawTitleScreen(ctx, state, time) {
  const grad = ctx.createLinearGradient(0, 72, 0, ET.H);
  grad.addColorStop(0, 'rgba(24,16,10,0.88)');
  grad.addColorStop(0.55, 'rgba(24,16,10,0.72)');
  grad.addColorStop(1, 'rgba(24,16,10,0.92)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 72, ET.W, ET.H - 72);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 74px Georgia, serif';
  ctx.shadowColor = 'rgba(255,122,60,0.65)'; ctx.shadowBlur = 26;
  ctx.fillText('EMBERFALL TACTICS', ET.W / 2, 172);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffb37a';
  ctx.font = 'italic 27px Georgia, serif';
  ctx.fillText('— The Ashen Vale —', ET.W / 2, 214);
  ctx.fillStyle = ET.COLORS.ink;
  ctx.font = '19px Arial';
  ctx.fillText('Kargath the Ashen Warlord has burned the vale. Lead five heroes across the river,', ET.W / 2, 254);
  ctx.fillText('use forest, ruins and hills, and end his reign over three maps.', ET.W / 2, 280);
  /* roster cards */
  const heroes = state.units.filter((u) => u.side === 'hero');
  heroes.forEach((u, i) => {
    const x = 92 + i * 224, y = 312, w = 204, h = 252;
    const c = ET.CLASSES[u.cls];
    ET.panelBox(ctx, x, y, w, h);
    ctx.fillStyle = c.color;
    ET.roundRectPath(ctx, x + 10, y + 10, w - 20, 104, 9); ctx.fill();
    const ghost = Object.assign({}, u, { px: x + w / 2, py: y + 66, flash: 0, acted: false, moved: false, hideLabel: true, burn: 0, stun: 0 });
    ET.drawUnitSprite(ctx, ghost, time);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff3d6'; ctx.font = 'bold 21px Georgia, serif';
    ctx.fillText(u.name, x + w / 2, y + 142);
    ctx.fillStyle = c.trim; ctx.font = 'bold 14px Arial';
    ctx.fillText(c.label.toUpperCase(), x + w / 2, y + 164);
    ctx.fillStyle = ET.COLORS.ink; ctx.font = '15px Arial';
    ctx.fillText('HP ' + u.maxHp + '   ATK ' + u.atk + '   DEF ' + u.def, x + w / 2, y + 190);
    ctx.fillText('MOV ' + u.mov + '   RNG ' + (u.minRange === u.range ? u.range : u.minRange + '–' + u.range) + '   SPD ' + u.spd, x + w / 2, y + 212);
    ctx.fillStyle = ET.COLORS.gold; ctx.font = 'bold 15.5px Arial';
    ctx.fillText('✦ ' + c.ability.name, x + w / 2, y + 238);
  });
  ET.drawButton(ctx, state, 'start', ET.W / 2 - 235, 600, 470, 66,
    '⚔  DEPLOY — MAP 1: THE ASHEN VALE', { primary: true, fontSize: 21 });
  ctx.fillStyle = ET.COLORS.dim; ctx.font = '15.5px Arial'; ctx.textAlign = 'center';
  ctx.fillText('Mouse: select · move · attack    Tab: next hero    1: ability    Space: end turn    Esc: cancel', ET.W / 2, 706);
  ctx.fillText('Blue tiles = movement · Red tiles = attack range · Forest/ruins = evade · Hills = +range', ET.W / 2, 732);
};

/* Victory / defeat overlay with battle statistics. */
ET.drawEndScreen = function drawEndScreen(ctx, state, time) {
  const won = state.screen === 'victory';
  ctx.fillStyle = won ? 'rgba(20,26,14,0.78)' : 'rgba(30,12,10,0.82)';
  ctx.fillRect(0, 72, ET.W, ET.H - 72);
  const x = ET.W / 2 - 330, y = 150, w = 660, h = 470;
  ET.panelBox(ctx, x, y, w, h);
  ctx.textAlign = 'center';
  ctx.fillStyle = won ? '#ffd98a' : '#ff8a7a';
  ctx.font = 'bold 58px Georgia, serif';
  ctx.shadowColor = won ? 'rgba(255,200,80,0.6)' : 'rgba(255,80,60,0.5)';
  ctx.shadowBlur = 20;
  ctx.fillText(won ? '★ VICTORY ★' : 'DEFEAT', ET.W / 2, y + 84);
  ctx.shadowBlur = 0;
  ctx.fillStyle = ET.COLORS.ink; ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText(won
    ? (state.mapIndex >= 2 ? 'The Ashen Warlord is slain. The vale breathes again.'
      : ET.MAPS[state.mapIndex].name + ' is liberated!')
    : 'The party has fallen in the Ashen Vale…', ET.W / 2, y + 124);
  if (won) {
    const stars = state.stats.heroDeaths === 0 ? 3 : state.stats.heroDeaths === 1 ? 2 : 1;
    ctx.font = '44px Arial';
    ctx.fillStyle = '#ffd34d';
    ctx.fillText('★'.repeat(stars) + '☆'.repeat(3 - stars), ET.W / 2, y + 178);
  }
  const rows = [
    ['Rounds fought', state.round],
    ['Enemies slain', state.stats.kills],
    ['Heroes fallen', state.stats.heroDeaths],
    ['Damage dealt', state.stats.damageDealt],
    ['Maps cleared', state.stats.mapsCleared + ' / 3'],
  ];
  ctx.font = '19px Arial';
  rows.forEach(([label, value], i) => {
    const ry = y + 226 + i * 36;
    ctx.textAlign = 'left'; ctx.fillStyle = ET.COLORS.dim;
    ctx.fillText(label, x + 150, ry);
    ctx.textAlign = 'right'; ctx.fillStyle = '#fff3d6'; ctx.font = 'bold 20px Arial';
    ctx.fillText(String(value), x + w - 150, ry);
    ctx.font = '19px Arial';
  });
  if (won && state.mapIndex < 2) {
    ET.drawButton(ctx, state, 'nextmap', ET.W / 2 - 280, y + h - 86, 270, 60,
      '▶ NEXT MAP', { primary: true, fontSize: 20 });
    ET.drawButton(ctx, state, 'restart', ET.W / 2 + 10, y + h - 86, 270, 60,
      '↻ REPLAY MAP', { fontSize: 19 });
  } else {
    ET.drawButton(ctx, state, 'restart', ET.W / 2 - 170, y + h - 86, 340, 60,
      won ? '↻ NEW CAMPAIGN' : '↻ TRY AGAIN', { primary: true, fontSize: 20 });
  }
};
