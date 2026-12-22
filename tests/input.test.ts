import { afterEach, expect, it, vi } from 'vitest';
import { bindInput } from '../src/input';

afterEach(() => vi.unstubAllGlobals());
function setup() {
  const page = new EventTarget();
  const board = new EventTarget();
  vi.stubGlobal('document', page);
  const turn = vi.fn();
  const running = vi.fn(() => true);
  const input = bindInput(board as HTMLCanvasElement, running, turn);
  function key(key: string, extra = {}) {
    const event = Object.assign(new Event('keydown', { cancelable: true }), {
      key,
      ...extra,
    });
    page.dispatchEvent(event);
    return event.defaultPrevented;
  }
  function touch(type: string, x: number, y: number, count = 1) {
    const point = { clientX: x, clientY: y, identifier: 1 };
    board.dispatchEvent(
      Object.assign(new Event(type), {
        touches: Array(count).fill(point),
        changedTouches: [point],
      }),
    );
  }
  return { input, key, touch, turn, running };
}
it('maps gameplay keys only while running, preserving shortcuts and activation', () => {
  const { input, key, turn, running } = setup();
  for (const [name, direction] of Object.entries({
    ArrowUp: 'up',
    ArrowDown: 'down',
    ArrowLeft: 'left',
    ArrowRight: 'right',
    w: 'up',
    s: 'down',
    a: 'left',
    d: 'right',
  })) {
    expect(key(name)).toBe(true);
    expect(turn).toHaveBeenLastCalledWith(direction);
  }
  for (const name of ['Enter', 'Tab', ' ']) expect(key(name)).toBe(false);
  for (const modifier of ['ctrlKey', 'metaKey', 'altKey', 'shiftKey'])
    expect(key('w', { [modifier]: true })).toBe(false);
  running.mockReturnValue(false);
  expect(key('ArrowDown')).toBe(false);
  input.dispose();
  running.mockReturnValue(true);
  expect(key('ArrowDown')).toBe(false);
  expect(turn).toHaveBeenCalledTimes(8);
});
it('uses the dominant axis and 16 pixel threshold; ignores invalidated gestures', () => {
  const { input, touch, turn } = setup();
  for (const [x, y, direction] of [
    [16, 0, 'right'],
    [-16, 4, 'left'],
    [2, 17, 'down'],
    [0, -16, 'up'],
  ] as const) {
    touch('touchstart', 0, 0);
    touch('touchend', x, y, 0);
    expect(turn).toHaveBeenLastCalledWith(direction);
  }
  for (const [x, y] of [
    [15, 0],
    [20, 20],
  ]) {
    touch('touchstart', 0, 0);
    touch('touchend', x, y, 0);
  }
  touch('touchstart', 0, 0);
  touch('touchcancel', 0, 0);
  touch('touchend', 30, 0, 0);
  touch('touchstart', 0, 0);
  touch('touchstart', 2, 3, 2);
  touch('touchend', 30, 0, 0);
  touch('touchstart', 0, 0);
  input.clearGesture();
  touch('touchend', 30, 0, 0);
  input.dispose();
  touch('touchstart', 0, 0);
  touch('touchend', 30, 0, 0);
  expect(turn).toHaveBeenCalledTimes(4);
});

it('cancels a swipe when a second finger touches outside the canvas', () => {
  const { touch, turn } = setup();
  touch('touchstart', 0, 0);
  document.dispatchEvent(
    Object.assign(new Event('touchstart'), {
      touches: [{ identifier: 1 }, { identifier: 2 }],
    }),
  );
  touch('touchend', 30, 0, 0);
  expect(turn).not.toHaveBeenCalled();

  touch('touchstart', 0, 0);
  touch('touchend', 0, 30, 0);
  expect(turn).toHaveBeenCalledTimes(1);
  expect(turn).toHaveBeenCalledWith('down');
});
