// The game's rules and state, with no drawing and no browser in it: the screens (title,
// play, ending), the two-item inventory, the lantern and the chest, the dialogue line,
// and which hotspot the pointer is over. Clicking is the whole verb: click a hotspot to
// use it, click an inventory item to hold it, then click a hotspot to use the held item
// on it. Every click answers with a line of dialogue, so the game always tells the
// player what just happened and what to try next.
import { HOTSPOTS, HOTSPOT_ORDER, LINES } from './config.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_END = 2;

export function createWorld() {
  const state = {
    screen: SCREEN_TITLE,
    hasKey: false,
    hasOil: false,
    selected: null,
    lanternLit: false,
    chestOpen: false,
    dialogue: null,
    hovered: null,
    moves: 0,
    won: false,
  };

  function reset() {
    state.screen = SCREEN_TITLE;
    state.hasKey = false;
    state.hasOil = false;
    state.selected = null;
    state.lanternLit = false;
    state.chestOpen = false;
    state.dialogue = null;
    state.hovered = null;
    state.moves = 0;
    state.won = false;
  }

  /** The hotspot id under a point in scene coordinates, or null. */
  function hotspotAt(x, y) {
    for (const id of HOTSPOT_ORDER) {
      const h = HOTSPOTS[id];
      if (x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h) return id;
    }
    return null;
  }

  /** The inventory slot (key or oil) under a point, or null. */
  function slotAt(x, y) {
    if (y < 648 || y > 704) return null;
    if (x >= 560 && x < 624) return 'key';
    if (x >= 640 && x < 704) return 'oil';
    return null;
  }

  function say(line) {
    state.dialogue = line;
  }

  function useLantern() {
    if (state.lanternLit) {
      say(LINES.lanternBurning);
      return;
    }
    if (state.selected === 'oil' || state.hasOil) {
      state.lanternLit = true;
      state.selected = null;
      say(LINES.lanternLit);
      return;
    }
    say(LINES.lanternDry);
  }

  function useChest() {
    if (state.chestOpen) {
      say(LINES.chestOpen);
      return;
    }
    if (!(state.selected === 'key' || state.hasKey)) {
      say(LINES.chestLocked);
      return;
    }
    state.chestOpen = true;
    state.selected = null;
    if (!state.lanternLit) {
      say(LINES.chestDark);
      return;
    }
    state.won = true;
    state.screen = SCREEN_END;
    say(LINES.chestOpen);
  }

  function useHotspot(id) {
    // A held item used on the wrong thing answers in its own words.
    if (state.selected === 'key' && id === 'lantern') {
      say(LINES.keyOnLantern);
      return;
    }
    if (state.selected === 'oil' && id === 'chest') {
      say(LINES.oilOnChest);
      return;
    }
    if (state.selected && id !== 'lantern' && id !== 'chest') {
      say(LINES.wrongUse);
      state.selected = null;
      return;
    }
    if (id === 'key') {
      if (state.hasKey) say(LINES.keyAgain);
      else {
        state.hasKey = true;
        say(LINES.keyTake);
      }
    } else if (id === 'oil') {
      if (state.hasOil) say(LINES.oilAgain);
      else {
        state.hasOil = true;
        say(LINES.oilTake);
      }
    } else if (id === 'lantern') useLantern();
    else if (id === 'chest') useChest();
    else if (id === 'window') say(LINES.window);
    else if (id === 'milo') say(LINES.milo);
  }

  /**
   * One click, in logical coordinates. Returns true when the click did something the
   * player can see, so the caller knows whether to repaint or re-announce.
   */
  function click(x, y) {
    if (state.screen === SCREEN_TITLE) {
      state.screen = SCREEN_PLAY;
      say(LINES.intro);
      state.moves += 1;
      return true;
    }
    if (state.screen === SCREEN_END) {
      reset();
      state.screen = SCREEN_PLAY;
      say(LINES.intro);
      state.moves += 1;
      return true;
    }
    const slot = slotAt(x, y);
    if (slot) {
      const owned = slot === 'key' ? state.hasKey : state.hasOil;
      if (!owned) return false;
      state.selected = state.selected === slot ? null : slot;
      state.moves += 1;
      return true;
    }
    const id = hotspotAt(x, y);
    if (id === null) {
      state.selected = null;
      return false;
    }
    state.moves += 1;
    useHotspot(id);
    return true;
  }

  /** Pointer movement: only the hovered hotspot changes, for its glow and label. */
  function hover(x, y) {
    if (state.screen !== SCREEN_PLAY) {
      state.hovered = null;
      return;
    }
    state.hovered = hotspotAt(x, y);
  }

  /** A plain snapshot for tests and screenshots to read without touching the state. */
  function summary() {
    return {
      screen: state.screen,
      hasKey: state.hasKey,
      hasOil: state.hasOil,
      selected: state.selected,
      lanternLit: state.lanternLit,
      chestOpen: state.chestOpen,
      won: state.won,
      moves: state.moves,
      dialogue: state.dialogue ? `${state.dialogue.who}: ${state.dialogue.text}` : null,
      hovered: state.hovered,
    };
  }

  reset();
  return { state, reset, click, hover, hotspotAt, slotAt, summary };
}
