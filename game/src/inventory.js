// The three keepsakes of the night and the strip that carries them. Each item has
// one clear story job: the brass key opens the store room, the oil can feeds the
// lamp, the matches light it. Icons are drawn, not loaded, so the game stays a
// handful of text files with no assets to fetch.

import { PALETTE } from './config.js';

export const ITEMS = {
  key: {
    name: 'Brass Key',
    blurb: 'Heavy, cold, and older than the lighthouse. It opens the store room.',
  },
  matches: {
    name: 'Tin of Matches',
    blurb: 'Wren keeps them dry in the top drawer. Enough for one good flame.',
  },
  oilcan: {
    name: 'Oil Can',
    blurb: 'Copper, dented, and full of lamp oil. It pours with a thin, steady spout.',
  },
};

/** Draw one item's icon centred on (x, y) inside a `size` box. */
export function drawItemIcon(ctx, item, x, y, size) {
  const s = size / 48;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineWidth = 2.4;
  if (item === 'key') {
    // A bow, a stem and two teeth: brass reads by its pale gold and its ring.
    ctx.strokeStyle = PALETTE.brassLight;
    ctx.beginPath();
    ctx.arc(-9, -8, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-3, -2);
    ctx.lineTo(13, 14);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(8, 9);
    ctx.lineTo(15, 4);
    ctx.moveTo(12, 13);
    ctx.lineTo(19, 8);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(90,64,10,0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(-9, -8, 5.5, 0, Math.PI * 2);
    ctx.stroke();
  } else if (item === 'matches') {
    // A red tin, its lid ajar, three matchsticks standing out of it.
    ctx.fillStyle = '#a03a2a';
    ctx.strokeStyle = '#5f2015';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-15, -2, 30, 16, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#c8542f';
    ctx.beginPath();
    ctx.roundRect(-16, -8, 32, 8, 3);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#e8dcc0';
    ctx.lineWidth = 2.6;
    for (const dx of [-7, 0, 7]) {
      ctx.beginPath();
      ctx.moveTo(dx, -6);
      ctx.lineTo(dx + 2, -17);
      ctx.stroke();
      ctx.fillStyle = '#7a2d1a';
      ctx.beginPath();
      ctx.arc(dx + 2, -18, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#e8dcc0';
    ctx.font = '700 8px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('LAMP', 0, 9);
  } else if (item === 'oilcan') {
    // A copper can: round body, long thin spout, loop handle.
    const copper = ctx.createLinearGradient(-14, 0, 14, 0);
    copper.addColorStop(0, '#8a4f26');
    copper.addColorStop(0.45, '#c97e3f');
    copper.addColorStop(1, '#7c421f');
    ctx.fillStyle = copper;
    ctx.strokeStyle = '#4c2712';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-13, -4, 26, 19, 5);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(8, -4);
    ctx.lineTo(19, -17);
    ctx.lineTo(22, -15);
    ctx.lineTo(13, -1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-4, -9, 6, Math.PI * 0.95, Math.PI * 1.95);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,220,160,0.5)';
    ctx.beginPath();
    ctx.roundRect(-9, -1, 5, 13, 2);
    ctx.fill();
  }
  ctx.restore();
}

/** The inventory slots along the bottom bar: fixed boxes the renderer fills. */
export function inventorySlots(barTop, count) {
  const slots = [];
  for (let i = 0; i < count; i += 1) {
    slots.push({ x: 24 + i * 76, y: barTop + 12, size: 72 });
  }
  return slots;
}
