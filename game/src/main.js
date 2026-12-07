// Boot and the one loop: the world holds the rules, the renderer paints what is
// there, and input is just clicks and hovers. The game moves between three screens:
// title, play and ending. Nothing here ticks on its own — the attic is still until
// the player clicks, which is the whole point of a point-and-click game.
//
// ?seed=N fixes the stars and dust. ?shot=start|play|light|end (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets window.__shotReady
// for a screenshot.
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld();
const renderer = createRenderer(canvas, createRandom(seed));

// The state a screenshot or a play-test reads back, without touching the world.
function expose() {
  window.__gameState = world.summary();
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state);
    painted += 1;
    expose();
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, {
    onClick(x, y) {
      if (world.click(x, y)) announce();
    },
    onHover(x, y) {
      world.hover(x, y);
    },
    onRestart() {
      world.reset();
      announce();
    },
  });

  // Screen readers (and anyone watching the page's text) hear the dialogue lines.
  function announce() {
    const d = world.state.dialogue;
    status.textContent = d ? `${d.who}: ${d.text}` : 'The Lantern Keeper’s Attic.';
  }

  function frame() {
    requestAnimationFrame(frame);
    renderer.draw(world.state);
    expose();
  }

  announce();
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
