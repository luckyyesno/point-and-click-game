// Pointer and keys, in logical stage coordinates. The canvas fills the window and
// the stage is letterboxed into it; this module owns the conversion, so the rest
// of the game only ever thinks in 1280x800. Clicks are queued as plain points and
// the game loop drains them — input never touches game state itself.

import { STAGE } from './config.js';

/** How the stage maps onto the real canvas: a scale and the letterbox offset. */
export function stageTransform(canvas) {
  const scale = Math.min(canvas.width / STAGE.width, canvas.height / STAGE.height);
  return {
    scale,
    ox: (canvas.width - STAGE.width * scale) / 2,
    oy: (canvas.height - STAGE.height * scale) / 2,
  };
}

export function createInput(canvas, { onKey } = {}) {
  const pointer = { x: -100, y: -100, inside: false };
  const clicks = [];

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    const px = (event.clientX - rect.left) * (canvas.width / rect.width);
    const py = (event.clientY - rect.top) * (canvas.height / rect.height);
    const { scale, ox, oy } = stageTransform(canvas);
    return { x: (px - ox) / scale, y: (py - oy) / scale };
  }

  canvas.addEventListener('pointermove', (event) => {
    const p = toLogical(event);
    pointer.x = p.x;
    pointer.y = p.y;
    pointer.inside = p.x >= 0 && p.y >= 0 && p.x <= STAGE.width && p.y <= STAGE.height;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toLogical(event);
    if (p.x >= 0 && p.y >= 0 && p.x <= STAGE.width && p.y <= STAGE.height) clicks.push(p);
  });
  canvas.addEventListener('pointerleave', () => {
    pointer.inside = false;
  });
  window.addEventListener('keydown', (event) => {
    if (onKey) onKey(event.code);
  });

  return {
    pointer,
    /** Take every queued click since the last call. */
    drainClicks() {
      return clicks.splice(0, clicks.length);
    },
  };
}

/** The hotspot whose rectangle holds (x, y), or null. Later entries win overlaps. */
export function hotspotAt(hotspots, x, y) {
  for (let i = hotspots.length - 1; i >= 0; i -= 1) {
    const r = hotspots[i].rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return hotspots[i];
  }
  return null;
}
