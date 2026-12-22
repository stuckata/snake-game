import type { Direction } from './core/game';

const keys = new Map<string, Direction>([
  ['arrowup', 'up'],
  ['w', 'up'],
  ['arrowdown', 'down'],
  ['s', 'down'],
  ['arrowleft', 'left'],
  ['a', 'left'],
  ['arrowright', 'right'],
  ['d', 'right'],
]);

export function bindInput(
  canvas: HTMLCanvasElement,
  isRunning: () => boolean,
  onTurn: (direction: Direction) => void,
) {
  const events = new AbortController();
  const options = { signal: events.signal };
  let gesture: { id: number; x: number; y: number } | undefined;
  function clearGesture() {
    gesture = undefined;
  }

  document.addEventListener(
    'keydown',
    (event) => {
      if (
        !isRunning() ||
        event.defaultPrevented ||
        event.isComposing ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.shiftKey
      )
        return;
      const direction = keys.get(event.key.toLowerCase());
      if (!direction) return;
      event.preventDefault();
      onTurn(direction);
    },
    options,
  );

  canvas.addEventListener(
    'touchstart',
    (event) => {
      clearGesture();
      if (!isRunning() || event.touches.length !== 1) return;
      const touch = event.touches[0];
      gesture = { id: touch.identifier, x: touch.clientX, y: touch.clientY };
    },
    options,
  );
  // A second finger can land outside the canvas.
  document.addEventListener(
    'touchstart',
    (event) => {
      if (event.touches.length > 1) clearGesture();
    },
    options,
  );
  canvas.addEventListener('touchcancel', clearGesture, options);
  canvas.addEventListener(
    'touchend',
    (event) => {
      const start = gesture;
      clearGesture();
      if (!start || !isRunning() || event.touches.length) return;
      const end = event.changedTouches[0];
      if (!end || end.identifier !== start.id) return;
      const dx = end.clientX - start.x;
      const dy = end.clientY - start.y;
      if (
        Math.abs(dx) === Math.abs(dy) ||
        Math.max(Math.abs(dx), Math.abs(dy)) < 16
      )
        return;
      onTurn(
        Math.abs(dx) > Math.abs(dy)
          ? dx > 0
            ? 'right'
            : 'left'
          : dy > 0
            ? 'down'
            : 'up',
      );
    },
    options,
  );
  return {
    clearGesture,
    dispose: () => {
      clearGesture();
      events.abort();
    },
  };
}
