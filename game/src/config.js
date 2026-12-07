// Every tuning number, colour and line of dialogue in one place. The scene is a fixed
// 1280x720 logical area: the painted attic fills the top 560 pixels, a dialogue bar sits
// below it, and the inventory strip runs along the bottom. The renderer scales the whole
// area to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, sceneH: 560, dialogueY: 560, dialogueH: 72, inventoryY: 632 };

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

export const PALETTE = {
  wall: '#6b4a2f',
  wallDark: '#54371f',
  wallLight: '#7d5a3a',
  floor: '#4a3220',
  floorDark: '#3a2617',
  beam: '#3c2a18',
  sky: '#2b3a5e',
  skyDeep: '#1a2340',
  moon: '#f4e8c8',
  rug: '#8e3b46',
  rugTrim: '#d9a441',
  shelf: '#5d3d24',
  bookRed: '#a03d2d',
  bookBlue: '#33526e',
  bookGreen: '#4a6b3a',
  bookGold: '#c9973f',
  chest: '#6e4526',
  chestBand: '#c9973f',
  lanternGlow: '#ffb84d',
  lanternMetal: '#2f2a26',
  brass: '#d9a441',
  miloCloak: '#3f6b4f',
  miloHat: '#2f523d',
  miloSkin: '#e8b98a',
  panel: '#241a12',
  panelEdge: '#8a6a45',
  text: '#f2e6cf',
  muted: '#b9a586',
  highlight: '#ffd97a',
};

export const HOTSPOTS = {
  window: { x: 205, y: 60, w: 190, h: 190, label: 'Round window' },
  oil: { x: 118, y: 268, w: 72, h: 64, label: 'Oil flask' },
  lantern: { x: 596, y: 84, w: 96, h: 118, label: 'Storm lantern' },
  milo: { x: 468, y: 282, w: 116, h: 182, label: 'Milo' },
  chest: { x: 788, y: 438, w: 224, h: 122, label: 'Cedar chest' },
  key: { x: 1018, y: 372, w: 96, h: 52, label: 'Brass key' },
};

/** Click order when hotspots overlap: the smallest, most specific one wins. */
export const HOTSPOT_ORDER = ['key', 'oil', 'lantern', 'chest', 'window', 'milo'];

export const ITEMS = {
  key: { name: 'Brass key', blurb: 'Cold as river water. It must fit the cedar chest.' },
  oil: { name: 'Oil flask', blurb: "Grandmother's lamp oil — just enough for one long night." },
};

/** Milo's lines, and the narrator's, keyed by the moment that says them. */
export const LINES = {
  intro: { who: 'Milo', text: 'Night is coming, and the attic is dark as a pocket. Light the storm lantern, then open the cedar chest — the star chart is in there.' },
  keyTake: { who: 'Milo', text: 'A brass key, cold as river water. This must open the cedar chest.' },
  keyAgain: { who: 'Milo', text: 'The key is already safe in my pocket.' },
  oilTake: { who: 'Milo', text: "Grandmother's lamp oil. Just enough for one long night." },
  oilAgain: { who: 'Milo', text: 'The flask is already in my satchel.' },
  lanternDry: { who: 'Milo', text: 'The storm lantern is dry as bone. It needs oil before it will burn.' },
  lanternLit: { who: 'Milo', text: 'The lantern catches with a soft whoomph! Golden light spills across the attic.' },
  lanternBurning: { who: 'Milo', text: 'The lantern burns steady and warm. No dark corner left to hide in.' },
  chestLocked: { who: 'Milo', text: 'Locked tight. The brass keyhole glints in the dark.' },
  chestDark: { who: 'Milo', text: 'The chest is open — but it is too dark in here to read a star chart. Light the lantern first.' },
  chestOpen: { who: 'Milo', text: "The star chart! Grandmother's map of the winter sky — and now I have the light to read it by." },
  window: { who: 'Narrator', text: 'Beyond the round window, the first stars prick the dusk. Night is coming, and the attic must be lit.' },
  milo: { who: 'Milo', text: "One lantern, one key, one map. Tonight we do this properly. — Milo, the lantern keeper" },
  wrongUse: { who: 'Milo', text: 'That does not work here.' },
  keyOnLantern: { who: 'Milo', text: 'The key does not fit the lantern. The lantern wants oil, not iron.' },
  oilOnChest: { who: 'Milo', text: 'Oil will not open a lock. The chest wants its key.' },
  end: { who: 'Milo', text: 'The light is lit, the chart is found. The attic is ready for the long night — click to play again.' },
};

export const TITLE = 'The Lantern Keeper’s Attic';
export const SUBTITLE = 'A tiny point-and-click adventure';
export const TITLE_HINT = 'Click anywhere to begin';
export const END_TITLE = 'The light is lit.';
export const END_HINT = 'Click to play again';
