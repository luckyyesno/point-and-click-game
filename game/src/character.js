// The people, drawn as silhouettes first and details second, so they read across
// the room and across a shrunk screenshot: Pip is a small triangle of yellow coat
// and red scarf with a lantern swinging at her side; Wren is a seated shape in a
// rocking chair, all shawl and bun, lit by her own fire.

import { PALETTE } from './config.js';

/**
 * Draw Pip with her feet at (x, y). `facing` is 1 (right) or -1 (left);
 * `walkPhase` advances while she walks and rests at 0 when she stands.
 * `lantern` is 0..1: how much warm glow her lamp throws on the room.
 */
export function drawPip(ctx, x, y, facing, walkPhase, t, lantern = 0.6) {
  const stride = Math.sin(walkPhase * 6.2);
  const bob = Math.abs(Math.sin(walkPhase * 6.2)) * 3.2;
  const top = y - 148 + bob;
  ctx.save();
  ctx.translate(x, 0);
  ctx.scale(facing, 1);
  ctx.translate(-x, 0);

  // The lantern's pool of light goes under everything she wears.
  if (lantern > 0) {
    const glow = ctx.createRadialGradient(x + 34, y - 62, 4, x + 34, y - 62, 120);
    glow.addColorStop(0, `rgba(255,190,100,${0.34 * lantern})`);
    glow.addColorStop(1, 'rgba(255,190,100,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 110, y - 190, 300, 210);
  }

  // Boots: two dark wedges, trading places as she walks.
  ctx.fillStyle = '#33241a';
  for (const side of [-1, 1]) {
    const lift = Math.max(0, stride * side) * 5;
    ctx.beginPath();
    ctx.roundRect(x + side * 13 - 8, y - 12 - lift, 17, 9, 3);
    ctx.fill();
  }
  // Legs under the coat hem.
  ctx.strokeStyle = '#4a3626';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x - 9, y - 34);
  ctx.lineTo(x - 11 + stride * 5, y - 10);
  ctx.moveTo(x + 9, y - 34);
  ctx.lineTo(x + 11 - stride * 5, y - 10);
  ctx.stroke();

  // The coat: a bell of mustard yellow, shaded on the far side.
  const coat = ctx.createLinearGradient(x - 34, 0, x + 34, 0);
  coat.addColorStop(0, PALETTE.coatShade);
  coat.addColorStop(0.35, PALETTE.coat);
  coat.addColorStop(1, PALETTE.coatShade);
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(x - 13, top + 34);
  ctx.bezierCurveTo(x - 30, top + 62, x - 36, y - 46, x - 38, y - 28);
  ctx.quadraticCurveTo(x, y - 18, x + 38, y - 28);
  ctx.bezierCurveTo(x + 36, y - 46, x + 30, top + 62, x + 13, top + 34);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,58,8,0.5)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  // Coat buttons and a belt line.
  ctx.fillStyle = 'rgba(70,44,6,0.65)';
  for (const by of [58, 78, 98]) {
    ctx.beginPath();
    ctx.arc(x + 2, top + by, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(70,44,6,0.4)';
  ctx.beginPath();
  ctx.moveTo(x - 30, y - 52);
  ctx.quadraticCurveTo(x, y - 46, x + 30, y - 52);
  ctx.stroke();

  // The far arm rests on the coat; the near arm reaches forward, lantern in hand.
  ctx.strokeStyle = PALETTE.coatShade;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 16, top + 52);
  ctx.quadraticCurveTo(x - 30, top + 84, x - 22, y - 44);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 15, top + 52);
  ctx.quadraticCurveTo(x + 33, top + 80, x + 35, y - 58);
  ctx.stroke();
  ctx.lineCap = 'butt';

  // The lantern: a small brass cage with a living flame, swinging as she walks.
  const swing = Math.sin(walkPhase * 6.2 + 0.7) * 4;
  const lx = x + 37 + swing;
  const ly = y - 52;
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 35, y - 58);
  ctx.lineTo(lx, ly - 14);
  ctx.stroke();
  ctx.fillStyle = '#2b1c10';
  ctx.beginPath();
  ctx.roundRect(lx - 10, ly - 16, 20, 26, 3);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassLight;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  const flick = 0.82 + Math.sin(t * 11 + x) * 0.18;
  ctx.fillStyle = `rgba(255,205,110,${0.95 * flick})`;
  ctx.beginPath();
  ctx.ellipse(lx, ly - 3, 5.4, 8 * flick, 0, 0, Math.PI * 2);
  ctx.fill();

  // Head inside the hood: a round face, a fringe of hair, one visible cheek.
  ctx.fillStyle = PALETTE.coatShade;
  ctx.beginPath();
  ctx.arc(x, top + 26, 27, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.skin;
  ctx.beginPath();
  ctx.arc(x + 3, top + 29, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.hair;
  ctx.beginPath();
  ctx.arc(x + 3, top + 15, 20, Math.PI * 1.02, Math.PI * 1.98);
  ctx.quadraticCurveTo(x + 3, top + 30, x - 17, top + 16);
  ctx.closePath();
  ctx.fill();
  // Eye and a determined little mouth.
  ctx.fillStyle = '#2c1c10';
  ctx.beginPath();
  ctx.arc(x + 12, top + 30, 2.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a5a34';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(x + 11, top + 40, 4.4, Math.PI * 0.15, Math.PI * 0.75);
  ctx.stroke();

  // The scarf: red, wrapped twice, its tail blown by the storm she is dressed for.
  ctx.fillStyle = PALETTE.scarf;
  ctx.beginPath();
  ctx.roundRect(x - 15, top + 42, 34, 11, 5);
  ctx.fill();
  const flutter = Math.sin(t * 2.6 + walkPhase * 3) * 3;
  ctx.beginPath();
  ctx.moveTo(x - 13, top + 48);
  ctx.quadraticCurveTo(x - 34, top + 56 + flutter, x - 40, top + 74 + flutter);
  ctx.quadraticCurveTo(x - 26, top + 72 + flutter, x - 12, top + 60);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Draw Wren seated in her rocking chair, the chair's base at (x, y). She rocks
 * slowly (t drives it) and otherwise keeps her hands folded over her shawl.
 */
export function drawWren(ctx, x, y, t) {
  const rock = Math.sin(t * 0.9) * 0.028;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rock);
  ctx.translate(-x, -y);

  // Rockers and chair legs: dark wood arcs on the floor.
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(x, y - 26, 64, Math.PI * 0.12, Math.PI * 0.88);
  ctx.stroke();
  ctx.lineWidth = 7;
  for (const dx of [-34, 30]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, y - 62);
    ctx.lineTo(x + dx - 4, y - 8);
    ctx.stroke();
  }
  // Chair back: two posts and a woven panel behind her shoulders.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(x - 46, y - 196, 9, 140);
  ctx.fillRect(x + 40, y - 196, 9, 140);
  ctx.fillStyle = '#6d5136';
  ctx.fillRect(x - 40, y - 190, 84, 74);
  ctx.strokeStyle = 'rgba(40,26,12,0.5)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x - 40, y - 178 + i * 15);
    ctx.lineTo(x + 44, y - 178 + i * 15);
    ctx.stroke();
  }

  // Her dress falls from the chair seat to her slippers.
  ctx.fillStyle = PALETTE.dress;
  ctx.beginPath();
  ctx.moveTo(x - 30, y - 108);
  ctx.bezierCurveTo(x - 40, y - 60, x - 34, y - 30, x - 38, y - 12);
  ctx.quadraticCurveTo(x, y - 2, x + 40, y - 12);
  ctx.bezierCurveTo(x + 36, y - 34, x + 32, y - 62, x + 28, y - 108);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2e2620';
  ctx.beginPath();
  ctx.ellipse(x - 16, y - 6, 11, 5, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 20, y - 6, 11, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Torso and shawl: a soft triangle of grey-violet over her shoulders.
  ctx.fillStyle = PALETTE.dress;
  ctx.beginPath();
  ctx.moveTo(x - 27, y - 108);
  ctx.quadraticCurveTo(x, y - 168, x + 27, y - 108);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.shawl;
  ctx.beginPath();
  ctx.moveTo(x - 30, y - 150);
  ctx.quadraticCurveTo(x, y - 122, x + 30, y - 150);
  ctx.lineTo(x + 22, y - 96);
  ctx.quadraticCurveTo(x, y - 112, x - 22, y - 96);
  ctx.closePath();
  ctx.fill();
  // Folded hands.
  ctx.fillStyle = PALETTE.skin;
  ctx.beginPath();
  ctx.ellipse(x, y - 98, 13, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Head: grey bun, lined face in profile toward the fire (she faces left).
  ctx.fillStyle = PALETTE.skin;
  ctx.beginPath();
  ctx.arc(x - 2, y - 176, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#cfc8bd';
  ctx.beginPath();
  ctx.arc(x - 4, y - 190, 19, Math.PI * 0.95, Math.PI * 2.05);
  ctx.quadraticCurveTo(x - 2, y - 172, x - 22, y - 188);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 15, y - 196, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c1c10';
  ctx.beginPath();
  ctx.arc(x - 14, y - 174, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,80,50,0.7)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(x - 13, y - 164, 4, Math.PI * 1.1, Math.PI * 1.8);
  ctx.stroke();
  ctx.restore();
}
