// Every tuning number and colour for The Last Light of Lampwick Cove in one place.
// The stage is a fixed 1280x800 logical canvas; the renderer scales it to the window,
// so nothing below depends on the real screen size.

export const STAGE = { width: 1280, height: 800 };

/** The floor band at the bottom of the stage: inventory strip and hover line live here. */
export const BAR = { top: 704, height: 96 };

/** Pip's walking speed, logical pixels a second. */
export const WALK_SPEED = 300;

/**
 * The palette: one stormy night, lit warm from inside. Sea and shadow are ink-teal;
 * every warm note (lamp oil, firelight, Pip's coat) is amber against it. Materials
 * keep their own surface language: wood is grain-brown, brass is pale gold, cloth
 * is muted, paper is bone.
 */
export const PALETTE = {
  ink: '#101d28',
  inkDeep: '#0b141c',
  sea: '#16283a',
  seaLight: '#274b63',
  wallWarm: '#6d5940',
  wallShade: '#4a3a29',
  woodDark: '#3d2b1a',
  wood: '#5d4226',
  woodLight: '#7d5a33',
  floor: '#4c3420',
  brass: '#c9a227',
  brassLight: '#ecd27a',
  amber: '#ffb45e',
  flame: '#ffdf9e',
  coat: '#e3a921',
  coatShade: '#b97f14',
  scarf: '#c0452b',
  skin: '#f0c49c',
  hair: '#5a3a22',
  shawl: '#7a5f7e',
  dress: '#4d5a68',
  paper: '#e8dcc0',
  text: '#f3ead6',
  textDim: '#b8ab90',
  panel: '#1c130bcc',
};

/** Type for faces: a serif for names and story text reads as lamplight and paper. */
export const FONT = 'Georgia, "Times New Roman", serif';

/** localStorage key for the mute choice (this browser only). */
export const MUTE_KEY = 'lampwick.muted';
