// The screenshot scenes behind ?shot=start|play|light|end. Each one plays the real
// game forward from a fresh world by calling the same click() the player's mouse
// calls, at the centre of each hotspot, so the frame is what a short game really
// looks like — and the same seed always gives the same frame.
import { HOTSPOTS } from './config.js';
import { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE } from './world.js';

function centre(id) {
  const h = HOTSPOTS[id];
  return { x: h.x + h.w / 2, y: h.y + h.h / 2 };
}

function clickAt(world, id) {
  const p = centre(id);
  world.click(p.x, p.y);
}

/** The scripted clicks that reach each named scene, in order. */
const SCRIPTS = {
  start: [],
  play: ['key', 'oil', 'window'],
  light: ['key', 'oil', 'lantern'],
  end: ['key', 'oil', 'lantern', 'chest'],
};

/**
 * Set `world` to the named scene (start, play, light or end; any other name is
 * start) and return the screen to draw over it.
 */
export function stageShot(name, world) {
  world.reset();
  const script = SCRIPTS[name] ?? SCRIPTS.start;
  if (script.length > 0) {
    // The first click wakes the title screen, exactly as a player's first click does.
    world.click(640, 360);
    for (const id of script) clickAt(world, id);
  }
  if (name === 'end') return { screen: SCREEN_END };
  if (name === 'start') return { screen: SCREEN_TITLE };
  return { screen: SCREEN_PLAY };
}

export { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE };
