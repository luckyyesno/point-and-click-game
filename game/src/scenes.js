// The three rooms as data — where a player can click, where Pip stands to use it,
// and what the story answers — plus the interaction rules themselves. Puzzles come
// from the story, never from combining everything with everything: the key is for
// the lock it hangs beside, the oil is for the lamp, the matches are for the wick,
// and everything else Pip touches answers with a line worth reading.

import { giveItem, hasItem } from './state.js';
import { wrenEntryNode } from './dialogue.js';

export const SCENES = {
  cottage: {
    title: 'The Keeper’s Cottage',
    floorY: 664,
    hotspots: [
      { id: 'wren', verb: 'Talk to', label: 'Wren', rect: { x: 372, y: 420, w: 150, h: 250 }, stand: { x: 585, y: 664 } },
      { id: 'fireplace', verb: 'Look at', label: 'the fire', rect: { x: 30, y: 190, w: 285, h: 380 }, stand: { x: 360, y: 650 } },
      { id: 'chest', verb: 'Open', label: 'the chest of drawers', rect: { x: 612, y: 388, w: 232, h: 182 }, stand: { x: 728, y: 664 } },
      { id: 'window', verb: 'Look at', label: 'the window', rect: { x: 868, y: 114, w: 220, h: 260 }, stand: { x: 978, y: 640 } },
      { id: 'keyhook', verb: 'Take', label: 'the brass key', rect: { x: 1082, y: 262, w: 56, h: 96 }, stand: { x: 1062, y: 664 } },
      { id: 'door', verb: 'Go to', label: 'the store room', rect: { x: 1136, y: 174, w: 136, h: 392 }, stand: { x: 1150, y: 664 } },
    ],
  },
  store: {
    title: 'The Store Room',
    floorY: 664,
    hotspots: [
      { id: 'doorback', verb: 'Go to', label: 'the cottage', rect: { x: 30, y: 192, w: 130, h: 374 }, stand: { x: 210, y: 664 } },
      { id: 'barrels', verb: 'Look at', label: 'the barrels', rect: { x: 84, y: 340, w: 300, h: 250 }, stand: { x: 330, y: 664 } },
      { id: 'shelf', verb: 'Look at', label: 'the long shelf', rect: { x: 392, y: 150, w: 520, h: 190 }, stand: { x: 560, y: 664 } },
      { id: 'oilcan', verb: 'Take', label: 'the oil can', rect: { x: 606, y: 246, w: 88, h: 96 }, stand: { x: 650, y: 664 } },
      { id: 'rope', verb: 'Look at', label: 'the rope coil', rect: { x: 968, y: 196, w: 104, h: 130 }, stand: { x: 1018, y: 664 } },
      { id: 'wickbox', verb: 'Look at', label: 'the wick box', rect: { x: 900, y: 440, w: 140, h: 130 }, stand: { x: 950, y: 664 } },
      { id: 'stairs', verb: 'Go to', label: 'the lamp', rect: { x: 1090, y: 140, w: 180, h: 460 }, stand: { x: 1120, y: 664 } },
    ],
  },
  lamp: {
    title: 'The Lamp Room',
    floorY: 668,
    hotspots: [
      { id: 'lamp', verb: 'Look at', label: 'the great lamp', rect: { x: 520, y: 140, w: 240, h: 530 }, stand: { x: 830, y: 668 } },
      { id: 'gallery', verb: 'Look at', label: 'the storm', rect: { x: 30, y: 40, w: 420, h: 360 }, stand: { x: 330, y: 640 } },
      { id: 'logbook', verb: 'Read', label: 'the logbook', rect: { x: 100, y: 470, w: 200, h: 110 }, stand: { x: 260, y: 668 } },
      { id: 'hatch', verb: 'Go to', label: 'the store room', rect: { x: 1014, y: 520, w: 210, h: 150 }, stand: { x: 1080, y: 668 } },
    ],
  },
};

const say = (speaker, text) => ({ say: { speaker, text } });
const pip = (text) => say('Pip', text);

/**
 * What happens when Pip reaches a hotspot and uses it bare-handed.
 * Returns an outcome: { say?, sound?, goto?, dialogue?, give?, endGame? }.
 */
export function interact(state, sceneId, hotspotId) {
  const f = state.flags;
  if (sceneId === 'cottage') {
    switch (hotspotId) {
      case 'wren': {
        const entry = wrenEntryNode(state);
        f.metWren = true;
        return { dialogue: 'wren', node: entry };
      }
      case 'fireplace':
        return pip(f.promised
          ? 'Wren’s fire. She will keep it — and the kettle on — till I am back.'
          : 'The one light in Lampwick that has not gone out tonight.');
      case 'chest':
        if (!f.gotMatches) {
          giveItem(state, 'matches');
          return { give: 'matches', sound: 'pickup', ...pip('Top drawer, under the darning: a tin of matches, dry as bone. Wren thinks of everything.') };
        }
        return pip('Needles, buttons, a forty-year-old tide table. Nothing else the night needs.');
      case 'window':
        f.lookedWindow = true;
        return pip(f.heardShip
          ? 'There — her light, winking through the rain. She is counting on ours answering.'
          : 'Rain like gravel on the glass. Somewhere out there the mail boat is feeling her way in.');
      case 'keyhook':
        if (!f.gotKey) {
          giveItem(state, 'key');
          return { give: 'key', sound: 'pickup', ...pip('The store-room key. Cold enough to sting.') };
        }
        return pip('An empty hook, worn bright by forty years of keys.');
      case 'door':
        if (f.doorUnlocked) return { goto: 'store', sound: 'door' };
        if (hasItem(state, 'key')) {
          f.doorUnlocked = true;
          return { goto: 'store', sound: 'unlock', ...pip('The key turns like it is arguing. Then — open.') };
        }
        return pip('Locked. Wren keeps the key on its hook by the door — it has hung there since before I was born.');
      default: break;
    }
  }
  if (sceneId === 'store') {
    switch (hotspotId) {
      case 'doorback': return { goto: 'cottage', sound: 'door' };
      case 'barrels':
        return pip('Salt pork, lamp oil gone to jelly, and — somewhere in the dark of the third barrel — a mouse with opinions.');
      case 'oilcan':
        if (!f.gotOil) {
          giveItem(state, 'oilcan');
          return { give: 'oilcan', sound: 'pickup', ...pip('The oil can, full to the shoulder. Carry it level, Wren says. Lamp oil finds every slope.') };
        }
        return pip('The shelf where the oil can stood. A clean ring in the dust.');
      case 'shelf':
        return pip('Jars of everything a lighthouse eats: wicks, washers, lampblack, tea. A whole life, shelved.');
      case 'rope':
        return pip('Good rope, tarred and coiled the keeper’s way. If the night wanted climbing gear, I would know by now.');
      case 'wickbox':
        return pip('Spare wicks — but they have taken the damp. Lighting one would smoke the lens black. The lamp wants oil and a match, not these.');
      case 'stairs': return { goto: 'lamp', sound: 'door' };
      default: break;
    }
  }
  if (sceneId === 'lamp') {
    switch (hotspotId) {
      case 'lamp':
        if (!f.lampFilled) return pip('The great lamp, cold and patient. Her reservoir is empty — she wants oil before anything.');
        return pip('Full and waiting. One dry match is all she asks now.');
      case 'gallery':
        return pip('The point, the rocks, and a small brave light feeling its way toward both. Not much longer, either way.');
      case 'logbook':
        return pip('“Oct. 3rd — Lamp lit at dusk, trimmed at midnight. All well.” Forty years of nights, all in Wren’s hand.');
      case 'hatch': return { goto: 'store', sound: 'door' };
      default: break;
    }
  }
  return pip('Nothing there the night needs.');
}

/**
 * What happens when the armed inventory item is used on a hotspot.
 * The three right answers move the story; every other pairing gets a line.
 */
export function useItem(state, sceneId, hotspotId, item) {
  const f = state.flags;
  if (item === 'key' && sceneId === 'cottage' && hotspotId === 'door') {
    return interact(state, 'cottage', 'door');
  }
  if (item === 'oilcan' && sceneId === 'lamp' && hotspotId === 'lamp') {
    if (!f.lampFilled) {
      f.lampFilled = true;
      return { sound: 'pour', ...pip('The oil goes in thin and steady, the gauge creeping up like a tide. Full. Now the flame.') };
    }
    return pip('She is full already. Any more would drown the wick.');
  }
  if (item === 'matches' && sceneId === 'lamp' && hotspotId === 'lamp') {
    if (!f.lampFilled) return pip('A match with no oil is a second of light and a burned finger. Oil first.');
    f.lampLit = true;
    return { sound: 'light', endGame: true, ...say('Pip', 'Catch. Catch— there. There you are.') };
  }
  if (item === 'matches' && sceneId === 'cottage' && hotspotId === 'fireplace') {
    return pip('The fire is already lit — it is the one thing tonight that is. Save the matches for the lamp.');
  }
  if (item === 'oilcan' && sceneId === 'cottage' && hotspotId === 'fireplace') {
    return pip('Lamp oil on a hearth fire? Wren would skin me. The oil is for the lamp.');
  }
  const names = { key: 'the key', matches: 'the matches', oilcan: 'the oil can' };
  return pip(`No. ${names[item] ?? 'That'} does not belong there — the night is particular about these things.`);
}
