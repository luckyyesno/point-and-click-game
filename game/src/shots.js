// The staged frames behind ?shot=cover|talk|lamp|end. Each one arranges the real
// game state exactly as honest play would leave it — same rooms, same pockets,
// same lines — and the renderer paints that state, so a screenshot is the game
// itself at a chosen moment, never a mock-up.

import { giveItem } from './state.js';

/**
 * Arrange `state` for the named frame and return where Pip stands, which way she
 * faces, and where the pointer rests (the cover rests it on a hotspot, so the
 * frame shows the cursor and the hover line doing their work).
 */
export function stageShot(name, state) {
  if (name === 'talk') {
    state.begun = true;
    state.scene = 'cottage';
    state.flags.metWren = true;
    state.dialogue = { tree: 'wren', node: 'first' };
    return { pip: { x: 618, y: 664, facing: 1 }, pointer: { x: 452, y: 520 } };
  }
  if (name === 'lamp') {
    state.begun = true;
    state.scene = 'lamp';
    giveItem(state, 'key');
    giveItem(state, 'matches');
    giveItem(state, 'oilcan');
    state.flags.doorUnlocked = true;
    state.flags.promised = true;
    state.say = { speaker: 'Pip', text: 'The great lamp, cold and patient. Oil first — then the flame.' };
    return { pip: { x: 836, y: 668, facing: -1 }, pointer: { x: 640, y: 300 } };
  }
  if (name === 'end') {
    state.begun = true;
    state.scene = 'lamp';
    giveItem(state, 'key');
    giveItem(state, 'matches');
    giveItem(state, 'oilcan');
    state.flags.doorUnlocked = true;
    state.flags.lampFilled = true;
    state.flags.lampLit = true;
    state.ended = true;
    return { pip: { x: 836, y: 668, facing: -1 }, pointer: { x: -100, y: -100 } };
  }
  // cover: the cottage, mid-errand — key and matches in her pockets, Wren mid-warning,
  // and the pointer resting on the chest of drawers she has just been told about.
  state.begun = true;
  state.scene = 'cottage';
  giveItem(state, 'key');
  giveItem(state, 'matches');
  state.flags.metWren = true;
  state.flags.heardShip = true;
  state.say = { speaker: 'Wren', text: 'The mail boat rounds the point at midnight, Pip — and our lamp is dark.' };
  return { pip: { x: 872, y: 664, facing: -1 }, pointer: { x: 700, y: 470 } };
}
