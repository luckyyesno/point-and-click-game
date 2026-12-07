// The whole game's memory in one small object: where Pip stands, what she carries,
// and every fact the story can remember. Wren's dialogue reads these flags, so the
// old keeper answers differently once Pip has taken the key, promised to help, or
// come back carrying the oil.

export function createState() {
  return {
    /** Current room: 'cottage', 'store' or 'lamp'. */
    scene: 'cottage',
    /** False until the player clicks past the title card. */
    begun: false,
    /** True once the lamp is lit and the ending card is up. */
    ended: false,
    /** Item ids in the order Pip picked them up: 'key', 'matches', 'oilcan'. */
    inventory: [],
    /** The inventory item the player has armed for use, or null. */
    selectedItem: null,
    /** Open dialogue: { tree: 'wren', node: '<id>' } or null. */
    dialogue: null,
    /** A one-line spoken aside (Pip or Wren) shown in the speech band, or null. */
    say: null,
    flags: {
      metWren: false,       // Pip has spoken to Wren at least once
      heardShip: false,     // Wren has told Pip about the mail boat
      promised: false,      // Pip promised to relight the lamp
      gotKey: false,
      gotMatches: false,
      gotOil: false,
      doorUnlocked: false,  // the store-room door has been opened with the key
      lampFilled: false,    // the lamp has its oil
      lampLit: false,
      lookedWindow: false,
      talkedAfterKey: false,
      talkedWithOil: false,
    },
  };
}

/** True when `item` is in Pip's pockets. */
export function hasItem(state, item) {
  return state.inventory.includes(item);
}

/** Put an item in Pip's pockets (once) and mark its story flag. */
export function giveItem(state, item) {
  if (!hasItem(state, item)) state.inventory.push(item);
  if (item === 'key') state.flags.gotKey = true;
  if (item === 'matches') state.flags.gotMatches = true;
  if (item === 'oilcan') state.flags.gotOil = true;
}
