// The painted rooms. Every scene is drawn from shapes and gradients on the canvas —
// no image files — with one light source each, materials that keep their own surface
// language (grain-brown wood, pale brass, bone paper, grey stone), and a seeded grain
// over everything so no surface reads as flat plastic. The same seed paints the same
// room every time, which the screenshots rely on.

import { PALETTE, STAGE } from './config.js';
import { drawItemIcon } from './inventory.js';

/** A tiny deterministic hash so rain and grain never need Math.random. */
function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

let grainPattern = null;
function getGrain(ctx) {
  if (grainPattern) return grainPattern;
  const tile = document.createElement('canvas');
  tile.width = 180;
  tile.height = 180;
  const g = tile.getContext('2d');
  const img = g.createImageData(180, 180);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 118 + Math.floor(hash(i) * 60);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  grainPattern = ctx.createPattern(tile, 'repeat');
  return grainPattern;
}

function grainOverlay(ctx, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = 'overlay';
  ctx.fillStyle = getGrain(ctx);
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);
  ctx.restore();
}

function vignette(ctx, strength = 0.32) {
  const v = ctx.createRadialGradient(640, 360, 320, 640, 380, 860);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, `rgba(2,6,10,${strength})`);
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);
}

/** A pool of warm light, laid down with 'lighter' so it lifts what is beneath it. */
function lightPool(ctx, x, y, r, alpha) {
  const g = ctx.createRadialGradient(x, y, 6, x, y, r);
  g.addColorStop(0, `rgba(255,176,92,${alpha})`);
  g.addColorStop(0.55, `rgba(255,150,70,${alpha * 0.35})`);
  g.addColorStop(1, 'rgba(255,140,60,0)');
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

function woodPlanks(ctx, x, y, w, h, base, dark) {
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = dark;
  ctx.lineWidth = 1.4;
  const rows = Math.max(2, Math.floor(h / 34));
  for (let i = 0; i <= rows; i += 1) {
    const yy = y + (h / rows) * i;
    ctx.beginPath();
    ctx.moveTo(x, yy);
    ctx.lineTo(x + w, yy);
    ctx.stroke();
    // One knot or grain wiggle a plank, never in the same place twice.
    const kx = x + hash(i * 7 + x) * w;
    ctx.beginPath();
    ctx.ellipse(kx, yy + 16, 7, 2.4, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function stoneBlocks(ctx, x, y, w, h, base, line) {
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = line;
  ctx.lineWidth = 1.6;
  const bh = 46;
  for (let row = 0; row * bh < h; row += 1) {
    const yy = y + row * bh;
    ctx.beginPath();
    ctx.moveTo(x, yy);
    ctx.lineTo(x + w, yy);
    ctx.stroke();
    const offset = row % 2 === 0 ? 0 : 60;
    for (let bx = offset; bx < w; bx += 120) {
      ctx.beginPath();
      ctx.moveTo(x + bx, yy);
      ctx.lineTo(x + bx, yy + bh);
      ctx.stroke();
    }
  }
}

/** Rain on glass: short bright streaks sliding down, seeded so a still frame holds still. */
function rainOnGlass(ctx, x, y, w, h, t) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.strokeStyle = 'rgba(200,225,245,0.4)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 26; i += 1) {
    const rx = x + hash(i * 3.1) * w;
    const speed = 26 + hash(i * 7.7) * 40;
    const ry = y + ((hash(i * 5.3) * h + t * speed) % h);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 2, ry + 13);
    ctx.stroke();
  }
  ctx.restore();
}

/** The sea through a window: layered dark water, a moon path, one far ship light. */
function seaView(ctx, x, y, w, h, t, shipBlink = true) {
  const sea = ctx.createLinearGradient(0, y, 0, y + h);
  sea.addColorStop(0, '#0e1c2a');
  sea.addColorStop(0.35, PALETTE.sea);
  sea.addColorStop(1, '#0c1622');
  ctx.fillStyle = sea;
  ctx.fillRect(x, y, w, h);
  // Moon path: a broken column of pale light.
  ctx.fillStyle = 'rgba(210,228,240,0.16)';
  for (let i = 0; i < 9; i += 1) {
    const yy = y + h * 0.34 + i * (h * 0.07);
    const ww = 12 + hash(i * 3.3) * 30 + Math.sin(t * 1.4 + i) * 4;
    ctx.fillRect(x + w * 0.62 - ww / 2, yy, ww, 2.4);
  }
  // Wave ticks.
  ctx.strokeStyle = 'rgba(160,200,225,0.18)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 14; i += 1) {
    const wx = x + hash(i * 9.1) * w;
    const wy = y + h * 0.4 + hash(i * 4.7) * h * 0.55;
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.quadraticCurveTo(wx + 8, wy - 3, wx + 17, wy);
    ctx.stroke();
  }
  // The mail boat: a small dark hull and a light that blinks through the rain.
  const bx = x + w * 0.24;
  const by = y + h * 0.52 + Math.sin(t * 0.8) * 2;
  ctx.fillStyle = '#060b11';
  ctx.beginPath();
  ctx.moveTo(bx - 22, by);
  ctx.lineTo(bx + 24, by);
  ctx.lineTo(bx + 15, by + 8);
  ctx.lineTo(bx - 14, by + 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(bx + 8, by - 12, 3, 12);
  const on = Math.sin(t * 1.7) > -0.2;
  if (shipBlink && on) {
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.arc(bx + 9.5, by - 14, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,217,138,0.25)';
    ctx.beginPath();
    ctx.arc(bx + 9.5, by - 14, 7, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** A usable thing glints: a four-point spark that breathes, so hotspots read as live. */
export function drawGlint(ctx, x, y, t, phase = 0) {
  const p = 0.55 + 0.45 * Math.sin(t * 2.2 + phase);
  const r = 7 + p * 3;
  ctx.save();
  ctx.globalAlpha = 0.35 + 0.4 * p;
  ctx.strokeStyle = PALETTE.brassLight;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------- the cottage

function paintCottage(ctx, state, t) {
  // Wall: warm plaster, darker at the top where the lamplight thins.
  const wall = ctx.createLinearGradient(0, 0, 0, 560);
  wall.addColorStop(0, '#54432e');
  wall.addColorStop(0.6, PALETTE.wallWarm);
  wall.addColorStop(1, '#5d4a33');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 1280, 560);
  woodPlanks(ctx, 0, 470, 1280, 92, '#5a4028', 'rgba(30,19,8,0.55)');
  woodPlanks(ctx, 0, 560, 1280, 144, PALETTE.floor, 'rgba(24,15,6,0.6)');
  // A braided rug under the middle of the room.
  ctx.fillStyle = '#71463a';
  ctx.beginPath();
  ctx.ellipse(560, 668, 250, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a5a48';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(560, 668, 205, 19, 0, 0, Math.PI * 2);
  ctx.stroke();

  // --- the fireplace, the room's one light source, far left
  ctx.fillStyle = '#3a3f45';
  ctx.fillRect(28, 196, 282, 372);
  ctx.fillStyle = '#4c5258';
  ctx.fillRect(40, 208, 258, 348);
  stoneBlocks(ctx, 40, 208, 258, 348, '#484e55', 'rgba(16,20,24,0.6)');
  // The firebox: a true arch, near-black inside, lit from its own heart.
  ctx.fillStyle = '#100b08';
  ctx.beginPath();
  ctx.moveTo(94, 534);
  ctx.lineTo(94, 402);
  ctx.arc(169, 402, 75, Math.PI, 0);
  ctx.lineTo(244, 534);
  ctx.closePath();
  ctx.fill();
  const heart = ctx.createRadialGradient(169, 505, 6, 169, 505, 105);
  heart.addColorStop(0, 'rgba(255,150,50,0.5)');
  heart.addColorStop(1, 'rgba(255,120,40,0)');
  ctx.fillStyle = heart;
  ctx.fillRect(64, 330, 210, 210);
  // Logs and a living fire, tall enough to light a room by.
  ctx.strokeStyle = '#2e1f12';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(116, 516);
  ctx.lineTo(214, 498);
  ctx.moveTo(120, 496);
  ctx.lineTo(218, 518);
  ctx.stroke();
  ctx.lineCap = 'butt';
  for (let i = 0; i < 6; i += 1) {
    const fx = 128 + i * 15;
    const fh = 62 + Math.sin(t * 9 + i * 1.9) * 15 + hash(i) * 26;
    const fg = ctx.createLinearGradient(0, 522, 0, 522 - fh);
    fg.addColorStop(0, 'rgba(224,110,30,0.95)');
    fg.addColorStop(0.7, 'rgba(255,170,60,0.9)');
    fg.addColorStop(1, 'rgba(255,230,160,0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(fx - 10, 522);
    ctx.quadraticCurveTo(fx, 522 - fh, fx + 10, 522);
    ctx.closePath();
    ctx.fill();
  }
  // A kettle hangs over the fire on its crane, black against the flame.
  ctx.strokeStyle = '#17130f';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(96, 356);
  ctx.lineTo(150, 392);
  ctx.lineTo(150, 424);
  ctx.stroke();
  ctx.fillStyle = '#17130f';
  ctx.beginPath();
  ctx.ellipse(150, 442, 21, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(138, 430);
  ctx.quadraticCurveTo(150, 414, 162, 430);
  ctx.stroke();
  // Mantel: a beam, a clock, a candle burned low.
  woodPlanks(ctx, 24, 176, 292, 22, PALETTE.wood, 'rgba(30,19,8,0.6)');
  ctx.fillStyle = '#2c2015';
  ctx.beginPath();
  ctx.roundRect(84, 118, 52, 60, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.paper;
  ctx.beginPath();
  ctx.arc(110, 148, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2c2015';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(110, 148);
  ctx.lineTo(110, 134);
  ctx.moveTo(110, 148);
  ctx.lineTo(121, 153);
  ctx.stroke();
  ctx.fillStyle = '#e6dbc2';
  ctx.fillRect(238, 140, 10, 38);
  ctx.fillStyle = PALETTE.flame;
  ctx.beginPath();
  ctx.ellipse(243, 132, 3.6, 7 + Math.sin(t * 12) * 1.4, 0, 0, Math.PI * 2);
  ctx.fill();

  // --- Wren's side table with her tea going cold
  woodPlanks(ctx, 548, 520, 108, 14, PALETTE.wood, 'rgba(30,19,8,0.5)');
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(560, 534, 10, 92);
  ctx.fillRect(634, 534, 10, 92);
  ctx.fillStyle = '#cfd6d4';
  ctx.beginPath();
  ctx.ellipse(600, 512, 17, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a4a26';
  ctx.beginPath();
  ctx.ellipse(600, 510, 12, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // --- the chest of drawers, centre right; the match tin sits on top until taken
  woodPlanks(ctx, 616, 408, 224, 156, PALETTE.wood, 'rgba(30,19,8,0.55)');
  ctx.strokeStyle = 'rgba(28,17,7,0.7)';
  ctx.lineWidth = 2;
  for (const dy of [452, 508]) {
    ctx.strokeRect(630, dy - 26, 196, 46);
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(728, dy - 3, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  woodPlanks(ctx, 606, 392, 244, 18, PALETTE.woodLight, 'rgba(30,19,8,0.5)');
  if (!state.flags.gotMatches) drawItemIcon(ctx, 'matches', 668, 372, 44);
  // A folded chart and a mug keep the top company.
  ctx.fillStyle = PALETTE.paper;
  ctx.save();
  ctx.translate(778, 386);
  ctx.rotate(-0.03);
  ctx.fillRect(-36, -7, 72, 14);
  ctx.strokeStyle = 'rgba(90,80,60,0.6)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(-36, -7, 72, 14);
  ctx.beginPath();
  ctx.moveTo(0, -7);
  ctx.lineTo(0, 7);
  ctx.moveTo(-36, 0);
  ctx.lineTo(36, 0);
  ctx.stroke();
  ctx.restore();

  // --- the window: storm, sea and the mail boat, right of centre
  ctx.fillStyle = '#241a10';
  ctx.beginPath();
  ctx.roundRect(872, 118, 218, 252, 90);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(884, 130, 194, 228, 80);
  ctx.clip();
  seaView(ctx, 884, 130, 194, 228, t);
  rainOnGlass(ctx, 884, 130, 194, 228, t);
  ctx.restore();
  ctx.strokeStyle = '#241a10';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(981, 130);
  ctx.lineTo(981, 358);
  ctx.moveTo(884, 244);
  ctx.lineTo(1078, 244);
  ctx.stroke();
  // Curtains, heavy and still.
  ctx.fillStyle = '#5e2f28';
  ctx.beginPath();
  ctx.moveTo(872, 118);
  ctx.quadraticCurveTo(906, 240, 890, 372);
  ctx.lineTo(856, 372);
  ctx.quadraticCurveTo(862, 240, 872, 118);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(1090, 118);
  ctx.quadraticCurveTo(1056, 240, 1072, 372);
  ctx.lineTo(1106, 372);
  ctx.quadraticCurveTo(1100, 240, 1090, 118);
  ctx.fill();

  // --- a wall shelf with the week's jars, and herbs drying by the chimney breast
  woodPlanks(ctx, 548, 152, 268, 13, PALETTE.wood, 'rgba(30,19,8,0.5)');
  const shelfJar = (jx, w, h, fill) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(jx, 152 - h, w, h, 5);
    ctx.fill();
    ctx.fillStyle = 'rgba(240,244,240,0.16)';
    ctx.fillRect(jx + 4, 152 - h + 6, 5, h - 14);
    ctx.fillStyle = '#2c2015';
    ctx.fillRect(jx + 3, 146 - h, w - 6, 7);
  };
  shelfJar(578, 40, 52, 'rgba(146,110,60,0.9)');
  shelfJar(640, 32, 40, 'rgba(110,130,96,0.9)');
  shelfJar(700, 44, 60, 'rgba(128,84,58,0.9)');
  shelfJar(766, 30, 36, 'rgba(150,140,110,0.9)');
  ctx.strokeStyle = '#3a2a16';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(528, 164);
  ctx.lineTo(528, 194);
  ctx.stroke();
  ctx.strokeStyle = '#5d7038';
  ctx.lineWidth = 3;
  for (let i = 0; i < 6; i += 1) {
    const hx = 516 + i * 4.4;
    ctx.beginPath();
    ctx.moveTo(528, 194);
    ctx.quadraticCurveTo(hx, 224, hx - 3, 252 + hash(i * 3) * 16);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a6d1f';
  ctx.fillRect(520, 188, 16, 9);

  // --- a framed picture of the lighthouse in better weather
  ctx.fillStyle = '#2c2015';
  ctx.fillRect(360, 128, 150, 108);
  ctx.fillStyle = '#9db8c4';
  ctx.fillRect(368, 136, 134, 92);
  ctx.fillStyle = '#33566b';
  ctx.fillRect(368, 196, 134, 32);
  ctx.fillStyle = '#e8e2d2';
  ctx.fillRect(424, 146, 16, 54);
  ctx.fillStyle = '#a03a2a';
  ctx.fillRect(424, 146, 16, 10);
  ctx.fillStyle = 'rgba(255,240,190,0.5)';
  ctx.beginPath();
  ctx.moveTo(440, 150);
  ctx.lineTo(492, 138);
  ctx.lineTo(492, 162);
  ctx.closePath();
  ctx.fill();

  // --- the store-room door, far right, and the key on its hook beside it
  woodPlanks(ctx, 1140, 178, 128, 384, '#4f3820', 'rgba(22,13,5,0.65)');
  ctx.strokeStyle = '#191007';
  ctx.lineWidth = 4;
  ctx.strokeRect(1140, 178, 128, 384);
  ctx.fillStyle = '#22252a';
  ctx.beginPath();
  ctx.arc(1166, 380, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a5f1c';
  ctx.fillRect(1163, 388, 6, 13);
  ctx.fillStyle = '#1d1410';
  ctx.font = '700 19px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('STORE', 1204, 156);
  ctx.fillStyle = '#241a10';
  ctx.fillRect(1100, 268, 10, 34);
  if (!state.flags.gotKey) {
    drawItemIcon(ctx, 'key', 1105, 322, 40);
    drawGlint(ctx, 1114, 306, t, 1.2);
  }

  // Firelight over the whole room, then shade at the edges.
  lightPool(ctx, 170, 430, 430, 0.5);
  lightPool(ctx, 243, 128, 90, 0.25);
  vignette(ctx, 0.3);
  grainOverlay(ctx, 0.05);
}

// ---------------------------------------------------------------- the store room

function paintStore(ctx, state, t) {
  stoneBlocks(ctx, 0, 0, 1280, 580, '#39434e', 'rgba(14,20,26,0.65)');
  // A high slit of a window with moonlight, back wall left of centre.
  ctx.fillStyle = '#0e1a26';
  ctx.fillRect(430, 62, 150, 96);
  ctx.fillStyle = '#c8d9e4';
  ctx.beginPath();
  ctx.arc(545, 92, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#141a20';
  ctx.lineWidth = 6;
  ctx.strokeRect(430, 62, 150, 96);
  ctx.beginPath();
  ctx.moveTo(505, 62);
  ctx.lineTo(505, 158);
  ctx.stroke();
  // Moonlight falls in a pale parallelogram.
  ctx.fillStyle = 'rgba(170,205,230,0.07)';
  ctx.beginPath();
  ctx.moveTo(430, 158);
  ctx.lineTo(580, 158);
  ctx.lineTo(660, 580);
  ctx.lineTo(470, 580);
  ctx.closePath();
  ctx.fill();
  stoneBlocks(ctx, 0, 580, 1280, 124, '#2e363f', 'rgba(10,15,20,0.7)');

  // --- the door back to the cottage, far left
  woodPlanks(ctx, 34, 196, 122, 366, '#4f3820', 'rgba(22,13,5,0.65)');
  ctx.strokeStyle = '#14100a';
  ctx.lineWidth = 4;
  ctx.strokeRect(34, 196, 122, 366);
  ctx.fillStyle = '#22252a';
  ctx.beginPath();
  ctx.arc(132, 386, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#aebfca';
  ctx.font = '700 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('COTTAGE', 95, 176);

  // --- barrels, left: three of them, staves bulging between iron hoops
  for (const [bx, base, s] of [[216, 592, 1], [318, 592, 0.84], [128, 592, 0.72]]) {
    const w = 58 * s;
    const h = 168 * s;
    const top = base - h;
    const body = ctx.createLinearGradient(bx - w, 0, bx + w, 0);
    body.addColorStop(0, '#4a3620');
    body.addColorStop(0.5, '#6d4e2c');
    body.addColorStop(1, '#453218');
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(bx - w * 0.82, top + 8);
    ctx.bezierCurveTo(bx - w * 1.04, top + h * 0.4, bx - w * 1.04, top + h * 0.62, bx - w * 0.82, base - 6);
    ctx.quadraticCurveTo(bx, base + 4, bx + w * 0.82, base - 6);
    ctx.bezierCurveTo(bx + w * 1.04, top + h * 0.62, bx + w * 1.04, top + h * 0.4, bx + w * 0.82, top + 8);
    ctx.quadraticCurveTo(bx, top - 4, bx - w * 0.82, top + 8);
    ctx.closePath();
    ctx.fill();
    // Staves: soft vertical curves following the bulge.
    ctx.strokeStyle = 'rgba(26,17,7,0.45)';
    ctx.lineWidth = 1.6;
    for (const f of [-0.55, -0.27, 0, 0.27, 0.55]) {
      ctx.beginPath();
      ctx.moveTo(bx + f * w * 0.82, top + 6);
      ctx.quadraticCurveTo(bx + f * w * 1.05, top + h / 2, bx + f * w * 0.82, base - 8);
      ctx.stroke();
    }
    // The lid, and two iron hoops that swell with the belly.
    ctx.fillStyle = '#7d5a33';
    ctx.beginPath();
    ctx.ellipse(bx, top + 7, w * 0.82, 8 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#22252a';
    ctx.lineWidth = 6 * s;
    for (const f of [0.24, 0.74]) {
      ctx.beginPath();
      ctx.ellipse(bx, top + h * f, w * (f === 0.24 ? 0.97 : 0.99), 7 * s, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // --- the long shelf, centre: jars, tins, boxes, and the oil can among them
  woodPlanks(ctx, 392, 330, 520, 18, PALETTE.wood, 'rgba(20,12,5,0.6)');
  woodPlanks(ctx, 392, 208, 520, 16, PALETTE.wood, 'rgba(20,12,5,0.6)');
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(420, 224, 12, 106);
  ctx.fillRect(872, 224, 12, 106);
  const jar = (jx, jy, w, h, fill) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(jx, jy, w, h, 6);
    ctx.fill();
    ctx.fillStyle = 'rgba(230,240,245,0.14)';
    ctx.fillRect(jx + 4, jy + 6, 5, h - 14);
    ctx.fillStyle = '#2c2015';
    ctx.fillRect(jx + 2, jy - 6, w - 4, 7);
  };
  jar(452, 258, 44, 66, 'rgba(140,160,120,0.75)');
  jar(512, 270, 36, 54, 'rgba(170,120,70,0.8)');
  jar(724, 262, 40, 62, 'rgba(120,140,170,0.75)');
  jar(788, 274, 34, 50, 'rgba(150,90,80,0.8)');
  // Upper shelf: folded sails and a biscuit tin.
  ctx.fillStyle = '#8a8272';
  ctx.beginPath();
  ctx.roundRect(470, 168, 130, 40, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,54,44,0.6)';
  ctx.strokeRect(470, 168, 130, 40);
  ctx.fillStyle = '#7a4a52';
  ctx.beginPath();
  ctx.roundRect(660, 156, 74, 52, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.paper;
  ctx.font = '700 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('TEA', 697, 188);
  if (!state.flags.gotOil) {
    drawItemIcon(ctx, 'oilcan', 648, 296, 62);
    drawGlint(ctx, 668, 272, t, 0.4);
  }

  // --- rope coil and crates, right
  ctx.strokeStyle = '#8a6f42';
  ctx.lineWidth = 9;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(1018, 268 + i * 6, 40 - i * 5, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#1c130b';
  ctx.fillRect(1010, 196, 16, 14);
  woodPlanks(ctx, 906, 452, 128, 112, PALETTE.wood, 'rgba(20,12,5,0.6)');
  woodPlanks(ctx, 948, 356, 118, 96, '#543e24', 'rgba(20,12,5,0.6)');
  // The wick box on the lower crate, stencilled by a careful hand.
  ctx.fillStyle = '#31404d';
  ctx.beginPath();
  ctx.roundRect(928, 492, 86, 44, 4);
  ctx.fill();
  ctx.fillStyle = PALETTE.paper;
  ctx.font = '700 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('WICKS', 971, 520);

  // --- the stair up to the lamp, far right: iron steps climbing to a lit hatch
  for (let i = 0; i < 5; i += 1) {
    const sy = 520 - i * 62;
    ctx.fillStyle = i % 2 === 0 ? '#39434e' : '#333e48';
    ctx.fillRect(1096 + i * 4, sy, 176 - i * 4, 62);
    ctx.fillStyle = 'rgba(190,205,215,0.28)';
    ctx.fillRect(1096 + i * 4, sy, 176 - i * 4, 3);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(1096 + i * 4, sy + 56, 176 - i * 4, 6);
  }
  // A handrail follows the climb.
  ctx.strokeStyle = '#59636e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(1104, 470);
  ctx.lineTo(1264, 190);
  ctx.stroke();
  ctx.lineWidth = 3;
  for (const [rx, ry] of [[1140, 408], [1190, 322], [1240, 236]]) {
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx, ry + 44);
    ctx.stroke();
  }
  // The hatch at the top stands open on lamplight.
  ctx.fillStyle = '#0d141b';
  ctx.fillRect(1128, 150, 128, 62);
  ctx.fillStyle = 'rgba(255,180,92,0.16)';
  ctx.fillRect(1134, 156, 116, 50);
  ctx.strokeStyle = '#4a545e';
  ctx.lineWidth = 3;
  ctx.strokeRect(1128, 150, 128, 62);
  ctx.fillStyle = '#aebfca';
  ctx.font = '700 16px Georgia, serif';
  ctx.fillText('THE LAMP', 1192, 132);

  vignette(ctx, 0.42);
  grainOverlay(ctx, 0.05);
}

// ---------------------------------------------------------------- the lamp room

function paintLampRoom(ctx, state, t) {
  const lit = state.flags.lampLit;
  // The gallery: a ring of tall windows onto the storm, most of the wall.
  const sky = ctx.createLinearGradient(0, 0, 0, 420);
  sky.addColorStop(0, '#0a1622');
  sky.addColorStop(1, '#18344c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 430);
  seaView(ctx, 0, 210, 1280, 220, t, !lit);
  // Moon, half lost in cloud: a soft wide bank drifting over its face.
  ctx.fillStyle = '#dfe9ee';
  ctx.beginPath();
  ctx.arc(1080, 92, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(13,26,40,0.32)';
  ctx.beginPath();
  ctx.ellipse(1050, 86, 74, 17, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(13,26,40,0.22)';
  ctx.beginPath();
  ctx.ellipse(1102, 102, 66, 13, 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(13,26,40,0.18)';
  ctx.beginPath();
  ctx.ellipse(1066, 70, 58, 11, -0.06, 0, Math.PI * 2);
  ctx.fill();
  // Rain across the whole gallery.
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 1280, 430);
  ctx.clip();
  ctx.strokeStyle = 'rgba(190,215,235,0.28)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 60; i += 1) {
    const rx = hash(i * 3.7) * 1280;
    const ry = (hash(i * 8.9) * 430 + t * (60 + hash(i) * 60)) % 430;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 4, ry + 18);
    ctx.stroke();
  }
  ctx.restore();
  // Window mullions: the ring's iron ribs.
  ctx.fillStyle = '#141a20';
  for (const mx of [150, 400, 880, 1130]) ctx.fillRect(mx, 0, 16, 430);
  ctx.fillRect(0, 420, 1280, 14);
  ctx.fillRect(0, 0, 1280, 10);
  // Wall below the glass, and the iron floor with its round grating.
  stoneBlocks(ctx, 0, 434, 1280, 130, '#39434e', 'rgba(14,20,26,0.65)');
  ctx.fillStyle = '#272e36';
  ctx.fillRect(0, 564, 1280, 140);
  ctx.strokeStyle = 'rgba(120,140,155,0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(640, 640, 330, 44, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(640, 640, 210, 27, 0, 0, Math.PI * 2);
  ctx.stroke();

  // --- the great lamp, centre: one iron body from floor to lens — a railed
  // platform, a tapered pedestal, the reservoir, and the lens on top of it.
  ctx.strokeStyle = 'rgba(201,162,39,0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, 606, 316, 40, 0, Math.PI * 0.06, Math.PI * 0.94);
  ctx.stroke();
  ctx.lineWidth = 2;
  for (const px of [368, 470, 810, 912]) {
    ctx.beginPath();
    ctx.moveTo(px, 606 - Math.abs(px - 640) * 0.055);
    ctx.lineTo(px, 648 - Math.abs(px - 640) * 0.1);
    ctx.stroke();
  }
  const iron = ctx.createLinearGradient(520, 0, 760, 0);
  iron.addColorStop(0, '#1d2126');
  iron.addColorStop(0.5, '#333a42');
  iron.addColorStop(1, '#1d2126');
  ctx.fillStyle = iron;
  ctx.beginPath();
  ctx.moveTo(548, 664);
  ctx.lineTo(584, 428);
  ctx.lineTo(696, 428);
  ctx.lineTo(732, 664);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#22272e';
  ctx.fillRect(536, 650, 208, 16);
  // Rivets down the pedestal's seams.
  ctx.fillStyle = 'rgba(160,175,185,0.4)';
  for (const ry of [470, 530, 590]) {
    for (const rx of [592 + (ry - 470) * 0.1, 688 - (ry - 470) * 0.1]) {
      ctx.beginPath();
      ctx.arc(rx, ry, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // The oil reservoir wears a gauge and a filler cap.
  ctx.fillStyle = '#3d434c';
  ctx.beginPath();
  ctx.roundRect(584, 500, 112, 64, 8);
  ctx.fill();
  ctx.strokeStyle = '#14171b';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = state.flags.lampFilled ? '#ffb45e' : '#59636e';
  ctx.beginPath();
  ctx.arc(640, 532, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#14171b';
  ctx.stroke();
  ctx.fillStyle = '#59636e';
  ctx.beginPath();
  ctx.roundRect(618, 478, 44, 16, 5);
  ctx.fill();
  // Lens housing: brass ribs around tall glass panels, standing on the pedestal.
  ctx.fillStyle = '#151312';
  ctx.beginPath();
  ctx.roundRect(536, 190, 208, 226, 14);
  ctx.fill();
  const glass = ctx.createLinearGradient(536, 0, 744, 0);
  if (lit) {
    glass.addColorStop(0, '#ffca6a');
    glass.addColorStop(0.5, '#fff3c4');
    glass.addColorStop(1, '#ffca6a');
  } else {
    glass.addColorStop(0, '#2b3d4a');
    glass.addColorStop(0.5, '#47627380');
    glass.addColorStop(1, '#24333f');
  }
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.roundRect(552, 206, 176, 194, 10);
  ctx.fill();
  // Prism bands across the lens.
  ctx.strokeStyle = lit ? 'rgba(160,90,10,0.55)' : 'rgba(160,190,205,0.28)';
  ctx.lineWidth = 3;
  for (const py of [244, 286, 328, 370]) {
    ctx.beginPath();
    ctx.moveTo(556, py);
    ctx.lineTo(724, py);
    ctx.stroke();
  }
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 6;
  ctx.strokeRect(544, 198, 192, 210);
  ctx.beginPath();
  ctx.moveTo(640, 198);
  ctx.lineTo(640, 408);
  ctx.stroke();
  // Cap and lightning rod.
  ctx.fillStyle = '#1d2126';
  ctx.beginPath();
  ctx.moveTo(524, 192);
  ctx.lineTo(640, 140);
  ctx.lineTo(756, 192);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(640, 148);
  ctx.lineTo(640, 108);
  ctx.stroke();

  if (lit) {
    // The beam: two wedges of light sweeping slow as a clock hand.
    const ang = Math.sin(t * 0.45) * 0.34;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const dir of [0, Math.PI]) {
      const a = ang + dir;
      const grad = ctx.createRadialGradient(640, 300, 20, 640, 300, 900);
      grad.addColorStop(0, 'rgba(255,220,140,0.5)');
      grad.addColorStop(1, 'rgba(255,210,120,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(640, 300);
      ctx.arc(640, 300, 900, a - 0.13, a + 0.13);
      ctx.closePath();
      ctx.fill();
    }
    lightPool(ctx, 640, 300, 330, 0.75);
    ctx.restore();
  }

  // --- the keeper's desk with the logbook, left; the hatch down, right
  woodPlanks(ctx, 108, 520, 190, 14, PALETTE.wood, 'rgba(20,12,5,0.6)');
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(122, 534, 11, 84);
  ctx.fillRect(272, 534, 11, 84);
  ctx.fillStyle = '#5d1f1a';
  ctx.save();
  ctx.translate(200, 508);
  ctx.rotate(-0.04);
  ctx.fillRect(-42, -10, 84, 20);
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(-38, -7, 36, 14);
  ctx.fillRect(3, -7, 36, 14);
  ctx.restore();
  ctx.fillStyle = '#161c22';
  ctx.beginPath();
  ctx.roundRect(1024, 560, 190, 96, 8);
  ctx.fill();
  ctx.strokeStyle = '#454f58';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(140,155,165,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(1036, 572, 166, 72, 6);
  ctx.stroke();
  // Hinges on the left, a heavy ring handle in the middle.
  ctx.fillStyle = '#454f58';
  ctx.fillRect(1040, 584, 10, 18);
  ctx.fillRect(1040, 614, 10, 18);
  ctx.strokeStyle = '#8a94a0';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(1119, 606, 15, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#aebfca';
  ctx.font = '700 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('DOWN', 1119, 540);

  vignette(ctx, lit ? 0.22 : 0.4);
  grainOverlay(ctx, 0.05);
}

// ---------------------------------------------------------------- the exterior (title)

function paintExterior(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, 800);
  sky.addColorStop(0, '#081220');
  sky.addColorStop(0.55, '#12283c');
  sky.addColorStop(1, '#0c1a28');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = '#e6edf2';
  ctx.beginPath();
  ctx.arc(218, 128, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(14,28,42,0.8)';
  ctx.beginPath();
  ctx.arc(192, 112, 36, 0, Math.PI * 2);
  ctx.fill();
  // Sea, two thirds down, with the moon's road on it.
  const sea = ctx.createLinearGradient(0, 500, 0, 800);
  sea.addColorStop(0, '#16324a');
  sea.addColorStop(1, '#0a1826');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 500, 1280, 300);
  ctx.fillStyle = 'rgba(215,232,242,0.13)';
  for (let i = 0; i < 12; i += 1) {
    const yy = 520 + i * 22;
    const ww = 26 + hash(i * 3.9) * 70 + Math.sin(t * 1.3 + i * 2) * 8;
    ctx.fillRect(218 - ww / 2 + Math.sin(t + i) * 6, yy, ww, 3);
  }
  ctx.strokeStyle = 'rgba(165,200,225,0.2)';
  for (let i = 0; i < 22; i += 1) {
    const wx = hash(i * 6.1) * 1280;
    const wy = 520 + hash(i * 2.3) * 260;
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.quadraticCurveTo(wx + 12, wy - 4, wx + 26, wy);
    ctx.stroke();
  }
  // The point: black rocks, the tower, and the keeper's cottage at its foot.
  ctx.fillStyle = '#060b10';
  ctx.beginPath();
  ctx.moveTo(700, 800);
  ctx.quadraticCurveTo(760, 600, 880, 560);
  ctx.quadraticCurveTo(1060, 520, 1180, 620);
  ctx.quadraticCurveTo(1250, 690, 1280, 720);
  ctx.lineTo(1280, 800);
  ctx.closePath();
  ctx.fill();
  // Tower: a tapered white column, banded red, its lamp dark.
  const tower = ctx.createLinearGradient(940, 0, 1060, 0);
  tower.addColorStop(0, '#8f9aa0');
  tower.addColorStop(0.5, '#d8dee0');
  tower.addColorStop(1, '#79858c');
  ctx.fillStyle = tower;
  ctx.beginPath();
  ctx.moveTo(952, 566);
  ctx.lineTo(972, 236);
  ctx.lineTo(1028, 236);
  ctx.lineTo(1048, 566);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#9c3524';
  ctx.fillRect(966, 330, 68, 44);
  ctx.fillRect(958, 452, 84, 46);
  ctx.fillStyle = '#141a20';
  ctx.fillRect(962, 196, 76, 42);
  ctx.fillStyle = '#31424e';
  ctx.fillRect(970, 204, 60, 28);
  ctx.fillStyle = '#141a20';
  ctx.beginPath();
  ctx.moveTo(952, 198);
  ctx.lineTo(1000, 168);
  ctx.lineTo(1048, 198);
  ctx.closePath();
  ctx.fill();
  // Cottage: one warm window against the night.
  ctx.fillStyle = '#0a0f14';
  ctx.fillRect(1052, 520, 150, 92);
  ctx.beginPath();
  ctx.moveTo(1042, 522);
  ctx.lineTo(1127, 478);
  ctx.lineTo(1212, 522);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffb45e';
  ctx.fillRect(1096, 552, 34, 38);
  ctx.strokeStyle = '#0a0f14';
  ctx.lineWidth = 3;
  ctx.strokeRect(1096, 552, 34, 38);
  lightPool(ctx, 1113, 571, 90, 0.4);
  // Rain over everything, slanting with the wind.
  ctx.strokeStyle = 'rgba(185,212,232,0.3)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 90; i += 1) {
    const rx = hash(i * 4.3) * 1340 - 30;
    const ry = (hash(i * 9.7) * 800 + t * (150 + hash(i * 2.2) * 120)) % 820;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 6, ry + 22);
    ctx.stroke();
  }
  vignette(ctx, 0.36);
  grainOverlay(ctx, 0.05);
}

export function createPainter() {
  return {
    paintScene(ctx, sceneId, state, t) {
      if (sceneId === 'store') paintStore(ctx, state, t);
      else if (sceneId === 'lamp') paintLampRoom(ctx, state, t);
      else paintCottage(ctx, state, t);
    },
    paintExterior(ctx, t) {
      paintExterior(ctx, t);
    },
  };
}
