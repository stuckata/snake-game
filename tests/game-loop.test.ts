import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createGame, type GameState } from '../src/core/game';
import { createGameLoop } from '../src/game-loop';

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});
function setup(state: GameState = createGame(() => 0)) {
  return createGameLoop(state, () => 0, vi.fn());
}
it('keeps the original deadline across valid, repeated and invalid inputs', () => {
  const loop = setup();
  loop.start();
  vi.advanceTimersByTime(75);
  loop.turn('left');
  loop.turn('up');
  loop.turn('up');
  loop.turn('down');
  loop.start();
  vi.advanceTimersByTime(124);
  expect(loop.getState().snake[0]).toEqual({ x: 10, y: 10 });
  vi.advanceTimersByTime(1);
  expect(loop.getState().snake[0]).toEqual({ x: 10, y: 9 });
  expect(vi.getTimerCount()).toBe(1);
});
it('rejects stale callbacks before touching the replacement timer and resumes after a full interval', () => {
  const spy = vi.spyOn(globalThis, 'setTimeout');
  const loop = setup();
  loop.start();
  const stale = spy.mock.calls[0][0] as () => void;
  vi.advanceTimersByTime(100);
  loop.pause();
  loop.pause();
  stale();
  expect(loop.getState().snake[0]).toEqual({ x: 10, y: 10 });
  expect(vi.getTimerCount()).toBe(0);
  loop.resume();
  loop.resume();
  vi.advanceTimersByTime(199);
  expect(loop.getState().snake[0].x).toBe(10);
  vi.advanceTimersByTime(1);
  expect(loop.getState().snake[0].x).toBe(11);
  const old = spy.mock.calls.at(-1)![0] as () => void;
  loop.restart();
  loop.restart();
  old();
  expect(loop.getState().snake[0].x).toBe(10);
  expect(vi.getTimerCount()).toBe(1);
  vi.advanceTimersByTime(200);
  expect(loop.getState().snake[0].x).toBe(11);
  loop.dispose();
  vi.advanceTimersByTime(500);
  expect(loop.getState().snake[0].x).toBe(11);
  expect(vi.getTimerCount()).toBe(0);
});
it('uses the post-food interval and stops at game over', () => {
  const loop = setup({ ...createGame(() => 0), food: { x: 11, y: 10 } });
  loop.start();
  vi.advanceTimersByTime(389);
  expect(loop.getState().snake[0].x).toBe(11);
  vi.advanceTimersByTime(1);
  expect(loop.getState().snake[0].x).toBe(12);
  vi.advanceTimersByTime(2000);
  expect(loop.getState().status).toBe('gameOver');
  expect(vi.getTimerCount()).toBe(0);
});
it('stops scheduling on the final food', () => {
  const loop = setup({
    ...createGame(() => 0),
    width: 4,
    height: 1,
    snake: [
      { x: 2, y: 0 },
      { x: 1, y: 0 },
      { x: 0, y: 0 },
    ],
    food: { x: 3, y: 0 },
  });
  loop.start();
  vi.advanceTimersByTime(200);
  expect(loop.getState().status).toBe('won');
  expect(vi.getTimerCount()).toBe(0);
});
