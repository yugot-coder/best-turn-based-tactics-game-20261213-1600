'use strict';
/* Procedural unit sprites: distinct silhouettes, weapons and team rings. */
ET.drawWeapon = function drawWeapon(ctx, u, cx, cy, s, time) {
  const c = ET.CLASSES[u.cls];
  const f = u.facing;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(f * s, s);
  ctx.lineCap = 'round';
  switch (c.weapon) {
    case 'sword': case 'dagger': {
      const len = c.weapon === 'sword' ? 26 : 17;
      ctx.strokeStyle = '#e8edf2'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(10, 2); ctx.lineTo(10 + len * 0.72, -len * 0.72); ctx.stroke();
      ctx.strokeStyle = '#8a6a42'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(6, 6); ctx.lineTo(11, 1); ctx.stroke();
      ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(7, -2); ctx.lineTo(13, 4); ctx.stroke();
      break;
    }
    case 'axe': case 'greataxe': {
      const big = c.weapon === 'greataxe';
      ctx.strokeStyle = '#6b4f2e'; ctx.lineWidth = big ? 5 : 4;
      ctx.beginPath(); ctx.moveTo(8, 12); ctx.lineTo(20, -20); ctx.stroke();
      ctx.fillStyle = '#c9d2da';
      ctx.beginPath();
      ctx.moveTo(20, -24); ctx.quadraticCurveTo(36, -16, 30, 0);
      ctx.quadraticCurveTo(24, -8, 18, -8); ctx.closePath(); ctx.fill();
      if (big) { ctx.fillStyle = '#ff7a3c'; ctx.beginPath(); ctx.arc(24, -13, 3.4, 0, 7); ctx.fill(); }
      break;
    }
    case 'bow': {
      ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(13, -4, 17, -1.25, 1.25); ctx.stroke();
      const topX = 13 + 17 * Math.cos(-1.25), topY = -4 + 17 * Math.sin(-1.25);
      const botX = 13 + 17 * Math.cos(1.25), botY = -4 + 17 * Math.sin(1.25);
      ctx.strokeStyle = 'rgba(240,240,230,0.9)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(topX, topY); ctx.lineTo(9, -4); ctx.lineTo(botX, botY); ctx.stroke();
      ctx.strokeStyle = '#d9c9a8'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(4, -4); ctx.lineTo(26, -4); ctx.stroke();
      ctx.fillStyle = '#e8edf2';
      ctx.beginPath(); ctx.moveTo(26, -7); ctx.lineTo(32, -4); ctx.lineTo(26, -1); ctx.closePath(); ctx.fill();
      break;
    }
    case 'staff': {
      ctx.strokeStyle = '#6b4f2e'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(13, 16); ctx.lineTo(17, -26); ctx.stroke();
      const glow = 0.75 + Math.sin(time * 4 + u.id) * 0.25;
      const orb = ctx.createRadialGradient(17, -31, 1, 17, -31, 11);
      const col = u.side === 'hero' ? '255,150,60' : '224,82,74';
      orb.addColorStop(0, 'rgba(255,240,200,' + glow + ')');
      orb.addColorStop(0.45, 'rgba(' + col + ',' + glow + ')');
      orb.addColorStop(1, 'rgba(' + col + ',0)');
      ctx.fillStyle = orb;
      ctx.beginPath(); ctx.arc(17, -31, 11, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffd9a0';
      ctx.beginPath(); ctx.arc(17, -31, 4.2, 0, 7); ctx.fill();
      break;
    }
    case 'mace': {
      ctx.strokeStyle = '#8a6a42'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(9, 8); ctx.lineTo(17, -12); ctx.stroke();
      ctx.fillStyle = '#e8b64c';
      ctx.beginPath(); ctx.arc(19, -17, 7.5, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff3cf';
      ctx.beginPath(); ctx.arc(16.5, -19.5, 2.8, 0, 7); ctx.fill();
      break;
    }
    case 'fangs': break;
  }
  ctx.restore();
};

ET.drawWarg = function drawWarg(ctx, u, time) {
  const c = ET.CLASSES[u.cls];
  const f = u.facing, bob = Math.sin(time * 3 + u.id * 2) * 1.2;
  ctx.save();
  ctx.translate(u.px, u.py + bob);
  ctx.scale(f, 1);
  ctx.fillStyle = c.color;
  ctx.beginPath(); ctx.ellipse(0, 2, 24, 13, 0, 0, 7); ctx.fill();           /* body */
  ctx.beginPath(); ctx.ellipse(23, -8, 12, 9, 0.25, 0, 7); ctx.fill();        /* head */
  ctx.beginPath(); ctx.moveTo(30, -4); ctx.lineTo(40, 0); ctx.lineTo(29, 4); ctx.closePath(); ctx.fill(); /* snout */
  ctx.fillStyle = c.trim;
  ctx.beginPath(); ctx.moveTo(15, -15); ctx.lineTo(19, -25); ctx.lineTo(23, -14); ctx.closePath(); ctx.fill(); /* ear */
  ctx.strokeStyle = c.color; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-22, -2); ctx.quadraticCurveTo(-34, -12, -30, -22); ctx.stroke(); /* tail */
  ctx.lineWidth = 5.5;
  for (const lx of [-15, -6, 12, 20]) {
    ctx.beginPath(); ctx.moveTo(lx, 10); ctx.lineTo(lx + (lx > 0 ? 2 : -2), 24); ctx.stroke();
  }
  ctx.fillStyle = '#ffd34d';
  ctx.beginPath(); ctx.arc(26, -10, 2.4, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(34, 1); ctx.lineTo(36.5, 7); ctx.lineTo(38.5, 1); ctx.closePath(); ctx.fill();
  ctx.restore();
};

ET.drawUnitSprite = function drawUnitSprite(ctx, u, time) {
  const c = ET.CLASSES[u.cls];
  const boss = !!c.boss;
  const s = boss ? 1.32 : u.cls === 'goblin' ? 0.82 : 1.0;
  const bob = Math.sin(time * 2.6 + u.id * 1.7) * 1.4;
  const cx = u.px, feetY = u.py + 24;
  /* team ring + shadow */
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(cx, feetY + 2, 21 * s, 7 * s, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = u.side === 'hero' ? '#57b6ff' : '#ff6b5e';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(cx, feetY + 2, 22 * s, 8 * s, 0, 0, 7); ctx.stroke();
  if (u.cls === 'warg') { ET.drawWarg(ctx, u, time); }
  else {
    ctx.save();
    ctx.translate(cx, feetY + bob);
    ctx.scale(s, s);
    /* cape for boss / rogue / mage */
    if (boss || u.cls === 'rogue' || u.cls === 'mage' || u.cls === 'hexer') {
      ctx.fillStyle = boss ? '#5e1f16' : c.trim;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.moveTo(-11, -38); ctx.lineTo(11, -38); ctx.lineTo(16, 2); ctx.lineTo(-16, 2);
      ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 1;
    }
    /* robe / body */
    const bodyGrad = ctx.createLinearGradient(0, -40, 0, 2);
    bodyGrad.addColorStop(0, c.color);
    bodyGrad.addColorStop(1, '#1c1c22');
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.moveTo(-13, 0); ctx.quadraticCurveTo(-12, -30, -7, -40);
    ctx.lineTo(7, -40); ctx.quadraticCurveTo(12, -30, 13, 0);
    ctx.quadraticCurveTo(0, 4, -13, 0);
    ctx.closePath(); ctx.fill();
    /* belt + trim */
    ctx.fillStyle = c.trim;
    ctx.fillRect(-10, -22, 20, 4);
    ctx.beginPath(); ctx.moveTo(0, -40); ctx.lineTo(5, -30); ctx.lineTo(-5, -30); ctx.closePath(); ctx.fill();
    /* shield for knight */
    if (u.cls === 'knight') {
      ctx.fillStyle = '#d9e6f5';
      ctx.strokeStyle = '#4a7fc9'; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-20, -34); ctx.lineTo(-8, -34); ctx.lineTo(-8, -18);
      ctx.quadraticCurveTo(-14, -10, -20, -18); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#4a7fc9';
      ctx.beginPath(); ctx.arc(-14, -26, 3.6, 0, 7); ctx.fill();
    }
    /* head */
    const skin = u.cls === 'goblin' || u.cls === 'orc' ? '#8ab55e' : u.cls === 'warlord' ? '#b08a6a' : '#f0c8a0';
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.arc(0, -48, 9.5, 0, 7); ctx.fill();
    /* headgear per class */
    ctx.fillStyle = c.color;
    if (u.cls === 'knight') {
      ctx.fillStyle = '#c9d2da';
      ctx.beginPath(); ctx.arc(0, -50, 10, Math.PI, 0); ctx.fill();
      ctx.fillRect(-10, -52, 20, 4);
      ctx.fillStyle = '#e0524a';
      ctx.beginPath(); ctx.moveTo(0, -62); ctx.quadraticCurveTo(9, -58, 7, -50); ctx.lineTo(-2, -52); ctx.closePath(); ctx.fill();
    } else if (u.cls === 'mage' || u.cls === 'hexer') {
      ctx.beginPath();
      ctx.moveTo(-12, -52); ctx.lineTo(13, -52); ctx.lineTo(3, -76); ctx.closePath(); ctx.fill();
      ctx.fillStyle = c.trim; ctx.fillRect(-12, -54, 25, 4);
    } else if (u.cls === 'cleric') {
      ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.ellipse(0, -61, 8, 3, 0, 0, 7); ctx.stroke();
      ctx.fillStyle = '#8a6a42';
      ctx.beginPath(); ctx.arc(0, -52, 9.5, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
    } else if (u.cls === 'rogue' || u.cls === 'darkarcher' || u.cls === 'archer') {
      ctx.beginPath(); ctx.arc(0, -49, 11, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-11, -49); ctx.lineTo(-8, -38); ctx.lineTo(-3, -46); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(11, -49); ctx.lineTo(8, -38); ctx.lineTo(3, -46); ctx.closePath(); ctx.fill();
    } else if (u.cls === 'goblin') {
      ctx.fillStyle = skin;
      ctx.beginPath(); ctx.moveTo(-8, -50); ctx.lineTo(-19, -56); ctx.lineTo(-9, -43); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(8, -50); ctx.lineTo(19, -56); ctx.lineTo(9, -43); ctx.closePath(); ctx.fill();
    } else if (u.cls === 'orc') {
      ctx.fillStyle = '#3a3a42';
      ctx.beginPath(); ctx.arc(0, -51, 10, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.moveTo(-6, -42); ctx.lineTo(-4.5, -47); ctx.lineTo(-2.5, -42); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(6, -42); ctx.lineTo(4.5, -47); ctx.lineTo(2.5, -42); ctx.closePath(); ctx.fill();
    } else if (boss) {
      ctx.fillStyle = '#2c2c34';
      ctx.beginPath(); ctx.arc(0, -50, 11, Math.PI, 0); ctx.fill();
      ctx.fillRect(-11, -52, 22, 5);
      ctx.strokeStyle = '#d9c9a8'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-10, -54); ctx.quadraticCurveTo(-20, -62, -17, -72); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(10, -54); ctx.quadraticCurveTo(20, -62, 17, -72); ctx.stroke();
      ctx.fillStyle = '#ff7a3c';
      ctx.beginPath(); ctx.arc(0, -56, 3.2, 0, 7); ctx.fill();
    }
    /* eyes */
    ctx.fillStyle = boss || u.side === 'enemy' ? '#ff5a3c' : '#26303c';
    ctx.beginPath(); ctx.arc(-3.4, -48, 1.5, 0, 7); ctx.arc(3.4, -48, 1.5, 0, 7); ctx.fill();
    ctx.restore();
    ET.drawWeapon(ctx, u, cx, feetY - 26 * s + bob, s, time);
  }
  if (u.flash > 0) {
    ctx.fillStyle = 'rgba(255,80,60,' + Math.min(0.55, u.flash) + ')';
    ctx.beginPath(); ctx.ellipse(cx, u.py - 8, 24 * s, 34 * s, 0, 0, 7); ctx.fill();
  }
  /* status pips */
  if (u.burn > 0) {
    ctx.fillStyle = '#ff7a3c';
    ctx.font = 'bold 15px Arial'; ctx.textAlign = 'center';
    ctx.fillText('▲', cx - 20, u.py - 52 * s);
  }
  if (u.stun > 0) {
    ctx.fillStyle = '#ffe27a';
    ctx.font = 'bold 16px Arial'; ctx.textAlign = 'center';
    ctx.fillText('✦', cx + 20, u.py - 52 * s);
  }
  if (u.hideLabel) return;
  /* name + HP bar */
  const barW = boss ? 62 : 50;
  const barY = u.py - (boss ? 92 : 76);
  ctx.font = 'bold 12.5px Arial';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(10,8,6,0.72)';
  const label = u.name;
  const tw = ctx.measureText(label).width + 10;
  ET.roundRectPath(ctx, cx - tw / 2, barY - 15, tw, 16, 4); ctx.fill();
  ctx.fillStyle = u.side === 'hero' ? '#bfe0ff' : '#ffc4ba';
  ctx.fillText(label, cx, barY - 3);
  ctx.fillStyle = 'rgba(10,8,6,0.8)';
  ET.roundRectPath(ctx, cx - barW / 2 - 1.5, barY + 1, barW + 3, 9, 3); ctx.fill();
  const frac = Math.max(0, u.hp / u.maxHp);
  ctx.fillStyle = frac > 0.5 ? '#5fd35f' : frac > 0.25 ? '#f2c94c' : '#e0524a';
  if (frac > 0) { ET.roundRectPath(ctx, cx - barW / 2, barY + 2.5, barW * frac, 6, 2.5); ctx.fill(); }
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 10.5px Arial';
  ctx.fillText(u.hp + '/' + u.maxHp, cx, barY + 9.5);
  /* acted dimming for heroes */
  if (u.side === 'hero' && u.acted && u.moved) {
    ctx.fillStyle = 'rgba(20,24,32,0.38)';
    ctx.beginPath(); ctx.ellipse(cx, u.py - 8, 25, 36, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#cfd8e3'; ctx.font = 'bold 13px Arial';
    ctx.fillText('DONE', cx, u.py + 40);
  }
};

ET.drawUnits = function drawUnits(ctx, state, time) {
  const sorted = [...state.units].filter((u) => !u.dead).sort((a, b) => a.py - b.py);
  for (const u of sorted) ET.drawUnitSprite(ctx, u, time);
  /* particles */
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.life / p.ttl);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  /* floating damage numbers */
  for (const fl of state.floaters) {
    const rise = state.frozen ? 0 : fl.t * 34;
    ctx.globalAlpha = state.frozen ? 1 : Math.max(0, 1 - fl.t / fl.ttl);
    ctx.font = 'bold ' + (fl.big ? 30 : 21) + 'px Arial';
    ctx.textAlign = 'center';
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(20,12,6,0.9)';
    ctx.strokeText(fl.text, fl.x, fl.y - rise);
    ctx.fillStyle = fl.color;
    ctx.fillText(fl.text, fl.x, fl.y - rise);
  }
  ctx.globalAlpha = 1;
};
