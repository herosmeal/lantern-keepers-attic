// Pointer input for a game played with the mouse: where the pointer is, in the
// canvas's own 1280x720 coordinates, and where it clicks. Keyboard is a courtesy:
// Space or Enter starts (or plays again), R restarts the scene, Escape lets go of
// a held item. The loop reads the pointer position every frame for hover glow.
import { FIELD } from './config.js';

export function createInput(canvas, handlers) {
  let pointer = { x: -1, y: -1 };

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
      y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    pointer = toLogical(event);
    handlers.onHover(pointer.x, pointer.y);
  });
  canvas.addEventListener('pointerdown', (event) => {
    pointer = toLogical(event);
    handlers.onClick(pointer.x, pointer.y);
  });
  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space' || event.code === 'Enter') {
      if (!event.repeat) handlers.onClick(FIELD.width / 2, FIELD.height / 2);
      event.preventDefault();
    } else if (event.code === 'KeyR') {
      if (!event.repeat && handlers.onRestart) handlers.onRestart();
    } else if (event.code === 'Escape') {
      handlers.onHover(-1, -1);
    }
  });

  return {
    pointer() {
      return pointer;
    },
  };
}
