// The frame, painted in layers: room, people, the usable things' glints, then the
// furniture of the interface — the speech band, the dialogue panel, the inventory
// strip, the hover tag and a cursor that changes its mind about what it is. The
// renderer is immediate-mode: each draw returns the hit rectangles of the buttons
// it just painted, and the game loop routes the next click through them.

import { BAR, FONT, PALETTE, STAGE } from './config.js';
import { createPainter, drawGlint } from './paint.js';
import { drawPip, drawWren } from './character.js';
import { ITEMS, drawItemIcon, inventorySlots } from './inventory.js';
import { SCENES } from './scenes.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

/** Split `text` into lines that fit `maxWidth` under the canvas's current font. */
export function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(trial).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

function panel(ctx, x, y, w, h, alpha = 0.88) {
  ctx.fillStyle = `rgba(16,11,7,${alpha})`;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(201,162,39,0.4)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const painter = createPainter();

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
  }
  window.addEventListener('resize', resize);
  resize();

  /** Draw one frame. `view` is the whole visible world, assembled by the game loop. */
  function draw(view) {
    const { state, t, pip, screen } = view;
    const hits = { choices: [], slots: [], mute: null, any: null };
    const scale = Math.min(canvas.width / STAGE.width, canvas.height / STAGE.height);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.inkDeep;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, (canvas.width - STAGE.width * scale) / 2, (canvas.height - STAGE.height * scale) / 2);

    if (screen === SCREEN_TITLE) {
      painter.paintExterior(ctx, t);
      drawTitle(t);
      drawCursor(view, null);
      return hits;
    }

    painter.paintScene(ctx, state.scene, state, t);
    const scene = SCENES[state.scene];

    // Wren sits in the cottage through the whole night.
    if (state.scene === 'cottage') drawWren(ctx, 452, 672, t);

    // Usable things glint, each on its own slow phase.
    for (const spot of scene.hotspots) {
      if (!spotGlints(state, spot.id)) continue;
      const r = spot.rect;
      drawGlint(ctx, r.x + r.w - 14, r.y + 14, t, r.x * 0.01);
    }

    // Pip, with her lantern: dimmer in the firelit cottage, brighter in the dark.
    const lantern = state.scene === 'cottage' ? 0.35 : 0.85;
    drawPip(ctx, pip.x, pip.y, pip.facing, pip.walkPhase, t, lantern);

    drawBottomBar(view, hits);

    if (screen === SCREEN_END) drawEnding(t);
    else if (state.dialogue) drawDialogue(view, hits);
    else if (state.say) drawSay(view);

    drawCursor(view, screen === SCREEN_PLAY ? view.hover : null);
    hits.mute = { x: 1216, y: 10, w: 52, h: 44 };
    drawMute(view.muted);
    return hits;
  }

  function spotGlints(state, id) {
    const f = state.flags;
    if (id === 'keyhook') return !f.gotKey;
    if (id === 'oilcan') return !f.gotOil;
    if (id === 'chest') return !f.gotMatches;
    if (id === 'lamp') return f.lampFilled && !f.lampLit;
    return false;
  }

  function drawTitle(t) {
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(6,10,14,0.35)';
    ctx.fillRect(0, 0, 1280, 800);
    ctx.font = `700 30px ${FONT}`;
    ctx.fillStyle = '#c8b98f';
    ctx.fillText('L A M P W I C K   C O V E', 640, 150);
    ctx.font = `700 84px ${FONT}`;
    ctx.fillStyle = PALETTE.text;
    ctx.shadowColor = 'rgba(0,0,0,0.7)';
    ctx.shadowBlur = 18;
    ctx.fillText('The Last Light', 640, 246);
    ctx.shadowBlur = 0;
    ctx.font = `italic 27px ${FONT}`;
    ctx.fillStyle = '#d8c9a3';
    ctx.fillText('a point & click adventure in one stormy night', 640, 300);
    ctx.font = `21px ${FONT}`;
    ctx.fillStyle = 'rgba(240,230,205,0.92)';
    const lines = [
      'The lighthouse lamp has gone out, and the mail boat rounds the point at midnight.',
      'Pip, the keeper’s apprentice, has a key, a promise, and one dry tin of matches.',
    ];
    lines.forEach((line, i) => ctx.fillText(line, 640, 356 + i * 32));
    const pulse = 0.6 + 0.4 * Math.sin(t * 2.4);
    ctx.font = `700 24px ${FONT}`;
    ctx.fillStyle = `rgba(255,200,110,${pulse})`;
    ctx.fillText('— click to begin —', 640, 470);
    ctx.font = `16px ${FONT}`;
    ctx.fillStyle = 'rgba(200,190,165,0.6)';
    ctx.fillText('headphones on · the rain is real · M mutes', 640, 756);
  }

  function drawEnding(t) {
    panel(ctx, 340, 250, 600, 268, 0.9);
    ctx.textAlign = 'center';
    ctx.font = `700 25px ${FONT}`;
    ctx.fillStyle = PALETTE.brassLight;
    ctx.fillText('THE LIGHT IS LIT', 640, 306);
    ctx.font = `20px ${FONT}`;
    ctx.fillStyle = PALETTE.text;
    const lines = [
      'The beam takes the point in one long sweep, and below it',
      'the mail boat answers with her own small light — and turns,',
      'safe, for the harbour. In the cottage, Wren puts the kettle on.',
    ];
    lines.forEach((line, i) => ctx.fillText(line, 640, 352 + i * 30));
    ctx.font = `italic 19px ${FONT}`;
    ctx.fillStyle = PALETTE.textDim;
    ctx.fillText('The Last Light of Lampwick Cove', 640, 462);
    const pulse = 0.6 + 0.4 * Math.sin(t * 2.4);
    ctx.font = `17px ${FONT}`;
    ctx.fillStyle = `rgba(255,200,110,${pulse})`;
    ctx.fillText('click to keep the light again', 640, 494);
  }

  function drawSay(view) {
    const { speaker, text } = view.state.say;
    ctx.font = `20px ${FONT}`;
    const lines = wrapText(ctx, text, 1060);
    const h = 34 + lines.length * 27;
    const y = 16;
    panel(ctx, 90, y, 1100, h, 0.86);
    ctx.textAlign = 'left';
    ctx.font = `700 15px ${FONT}`;
    ctx.fillStyle = speaker === 'Wren' ? '#c9a3d8' : PALETTE.brassLight;
    ctx.fillText(speaker.toUpperCase(), 118, y + 24);
    ctx.font = `20px ${FONT}`;
    ctx.fillStyle = PALETTE.text;
    lines.forEach((line, i) => ctx.fillText(line, 118, y + 52 + i * 27));
  }

  function drawDialogue(view, hits) {
    const node = view.dialogueNode;
    if (!node) return;
    ctx.font = `20px ${FONT}`;
    const lines = wrapText(ctx, node.text, 1060);
    const choices = node.choices ?? [];
    const h = 66 + lines.length * 27 + choices.length * 34 + (choices.length === 0 ? 26 : 8);
    const y = 16;
    panel(ctx, 90, y, 1100, h, 0.93);
    ctx.textAlign = 'left';
    ctx.font = `700 15px ${FONT}`;
    ctx.fillStyle = node.speaker === 'Wren' ? '#c9a3d8' : PALETTE.brassLight;
    ctx.fillText(node.speaker.toUpperCase(), 118, y + 26);
    ctx.font = `20px ${FONT}`;
    ctx.fillStyle = PALETTE.text;
    lines.forEach((line, i) => ctx.fillText(line, 118, y + 56 + i * 27));
    let cy = y + 66 + lines.length * 27;
    choices.forEach((choice, i) => {
      const rect = { x: 118, y: cy - 20, w: 900, h: 30 };
      const hovered = view.pointer.x >= rect.x && view.pointer.x <= rect.x + rect.w
        && view.pointer.y >= rect.y && view.pointer.y <= rect.y + rect.h;
      ctx.font = `19px ${FONT}`;
      ctx.fillStyle = hovered ? '#ffd98a' : '#d9cba6';
      ctx.fillText(`${hovered ? '▸' : '·'}  ${choice.label}`, 118, cy);
      hits.choices.push({ rect, index: i });
      cy += 34;
    });
    if (choices.length === 0) {
      const pulse = 0.5 + 0.5 * Math.sin(view.t * 3);
      ctx.font = `16px ${FONT}`;
      ctx.fillStyle = `rgba(255,217,138,${pulse})`;
      ctx.fillText(node.end ? '▸ (click to close)' : '▸ (click to continue)', 118, cy + 2);
    }
  }

  function drawBottomBar(view, hits) {
    const { state } = view;
    ctx.fillStyle = '#14100b';
    ctx.fillRect(0, BAR.top, STAGE.width, BAR.height);
    ctx.fillStyle = 'rgba(201,162,39,0.35)';
    ctx.fillRect(0, BAR.top, STAGE.width, 2);
    // Inventory slots.
    const slots = inventorySlots(BAR.top, 4);
    slots.forEach((slot, i) => {
      const item = state.inventory[i];
      ctx.fillStyle = '#221a12';
      ctx.beginPath();
      ctx.roundRect(slot.x, slot.y, slot.size, slot.size, 8);
      ctx.fill();
      ctx.strokeStyle = item && state.selectedItem === item ? '#ffd98a' : 'rgba(201,162,39,0.4)';
      ctx.lineWidth = item && state.selectedItem === item ? 2.6 : 1.4;
      ctx.stroke();
      if (item) {
        drawItemIcon(ctx, item, slot.x + slot.size / 2, slot.y + slot.size / 2, 52);
        hits.slots.push({ rect: { x: slot.x, y: slot.y, w: slot.size, h: slot.size }, item });
      }
    });
    // The hover line: what the cursor is touching, in words.
    ctx.textAlign = 'left';
    ctx.font = `20px ${FONT}`;
    if (view.hoverText) {
      ctx.fillStyle = '#e8dcc0';
      ctx.fillText(view.hoverText, 356, BAR.top + 58);
    } else {
      ctx.fillStyle = 'rgba(184,171,144,0.75)';
      ctx.font = `italic 18px ${FONT}`;
      ctx.fillText(state.selectedItem
        ? `Use ${ITEMS[state.selectedItem].name} with…`
        : SCENES[state.scene].title, 356, BAR.top + 58);
    }
    // The selected item's name, spelled out beside the slots.
    if (state.selectedItem) {
      ctx.font = `700 16px ${FONT}`;
      ctx.fillStyle = PALETTE.brassLight;
      ctx.fillText(ITEMS[state.selectedItem].name, 24, BAR.top + 90);
    }
  }

  function drawMute(muted) {
    ctx.save();
    ctx.fillStyle = 'rgba(16,11,7,0.6)';
    ctx.beginPath();
    ctx.roundRect(1216, 10, 52, 44, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(201,162,39,0.4)';
    ctx.stroke();
    ctx.fillStyle = muted ? '#8b7d63' : PALETTE.brassLight;
    ctx.beginPath();
    ctx.moveTo(1230, 26);
    ctx.lineTo(1238, 26);
    ctx.lineTo(1246, 18);
    ctx.lineTo(1246, 46);
    ctx.lineTo(1238, 38);
    ctx.lineTo(1230, 38);
    ctx.closePath();
    ctx.fill();
    if (muted) {
      ctx.strokeStyle = '#c0452b';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(1250, 24);
      ctx.lineTo(1260, 40);
      ctx.moveTo(1260, 24);
      ctx.lineTo(1250, 40);
      ctx.stroke();
    } else {
      ctx.strokeStyle = PALETTE.brassLight;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(1248, 32, 6, -0.9, 0.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(1248, 32, 10, -0.9, 0.9);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawCursor(view, hover) {
    const { x, y, inside } = view.pointer;
    if (!inside) return;
    ctx.save();
    if (hover) {
      // A small open hand of light: a ring and a dot, warm as the lantern.
      ctx.strokeStyle = '#ffd98a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#ffd98a';
      ctx.beginPath();
      ctx.arc(x, y, 2.4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // A brass arrow for plain walking ground.
      ctx.fillStyle = 'rgba(236,210,122,0.92)';
      ctx.strokeStyle = 'rgba(60,42,8,0.8)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 15, y + 15);
      ctx.lineTo(x + 6, y + 15);
      ctx.lineTo(x + 9, y + 24);
      ctx.lineTo(x + 5, y + 25);
      ctx.lineTo(x + 2, y + 16);
      ctx.lineTo(x - 3, y + 20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  return { draw, resize };
}
