// Wren's conversation, written as a small tree of nodes. She remembers: the entry
// node is chosen from the story flags, so she greets Pip one way before the key is
// taken, another once Pip carries it, and a third — steadier, prouder — once Pip
// comes back with the oil. Choices can set flags; the promise is what the night
// turns on, and she answers it by pointing Pip at the matches.

/**
 * A node: { speaker, text, choices?: [{label, goto, set}], next?: id, end?: true }.
 * `set` names a story flag to raise when the choice is taken or the node is shown.
 */
export const WREN_TREE = {
  first: {
    speaker: 'Wren',
    text: 'Listen to that wind, Pip. Forty years I have kept this light — and tonight, of all nights, it chooses to die.',
    choices: [
      { label: '“The mail boat — is it still coming?”', goto: 'ship' },
      { label: '“Then I will relight it.”', goto: 'promise' },
      { label: '“Your tea has gone cold.”', goto: 'tea' },
    ],
  },
  ship: {
    speaker: 'Wren',
    set: 'heardShip',
    text: 'Rounds the point at midnight, whatever the weather. If our lamp is dark, she will find the rocks instead of the harbour — and half the cove is aboard her.',
    choices: [
      { label: '“Then I will relight it.”', goto: 'promise' },
      { label: '“Tell me what the lamp needs.”', goto: 'needs' },
    ],
  },
  needs: {
    speaker: 'Wren',
    text: 'Oil in the reservoir, and a flame to catch the wick. The oil is in the store room — locked, mind. The key hangs on its hook by the door, where it has hung since before you were born.',
    choices: [
      { label: '“Then I will relight it.”', goto: 'promise' },
      { label: '“I should look around first.”', goto: 'hub' },
    ],
  },
  tea: {
    speaker: 'Wren',
    text: 'Cold tea and a dead lamp. We are a sorry pair tonight, you and I.',
    choices: [
      { label: '“The mail boat — is it still coming?”', goto: 'ship' },
      { label: '“Tell me what the lamp needs.”', goto: 'needs' },
    ],
  },
  promise: {
    speaker: 'Pip',
    set: 'promised',
    text: 'Then I will relight it, Wren. I promise.',
    next: 'promised',
  },
  promised: {
    speaker: 'Wren',
    text: 'Aye. You have your mother’s hands and your grandfather’s stubborn. Take the matches from the top drawer before you go — and keep them dry, whatever the rain says.',
    end: true,
  },
  hub: {
    speaker: 'Wren',
    text: 'Well, love?',
    choices: [
      { label: '“The mail boat — is it still coming?”', goto: 'ship' },
      { label: '“Tell me what the lamp needs.”', goto: 'needs' },
      { label: '“I will relight it. I promise.”', goto: 'promise' },
      { label: '“I should go.”', goto: 'bye' },
    ],
  },
  bye: {
    speaker: 'Wren',
    text: 'Go on, then. I will keep the fire — and the kettle on for when you are back.',
    end: true,
  },
  afterkey: {
    speaker: 'Wren',
    text: 'You have the key, then. The store-room lock is stiff — shoulder the door, do not force the iron.',
    choices: [
      { label: '“What am I looking for in there?”', goto: 'needs2' },
      { label: '“I will be quick.”', goto: 'bye' },
    ],
  },
  needs2: {
    speaker: 'Wren',
    text: 'A copper oil can, on the long shelf, full to the shoulder. Carry it level — lamp oil finds every slope.',
    end: true,
  },
  withoil: {
    speaker: 'Wren',
    text: 'Mind you carry that oil steady up the stair. A spill on iron steps is a broken neck, and I have buried enough keepers.',
    choices: [
      { label: '“And then the matches.”', goto: 'matchesline' },
      { label: '“I will be careful.”', goto: 'bye' },
    ],
  },
  matchesline: {
    speaker: 'Wren',
    text: 'And then the matches, love. You have a keeper’s hands. Go on — the boat is counting on them.',
    end: true,
  },
  again: {
    speaker: 'Wren',
    text: 'The fire is warm and the night is not. Go on, love — midnight is not waiting on either of us.',
    end: true,
  },
};

/**
 * Pick the node a new conversation with Wren starts on, from what Pip has done.
 * Raises the memory flags for talks she will not repeat the same way twice.
 */
export function wrenEntryNode(state) {
  const f = state.flags;
  if (!f.metWren) return 'first';
  if (f.gotOil && !f.talkedWithOil) {
    f.talkedWithOil = true;
    return 'withoil';
  }
  if (f.gotKey && !f.talkedAfterKey) {
    f.talkedAfterKey = true;
    return 'afterkey';
  }
  if (!f.promised) return 'hub';
  return 'again';
}
