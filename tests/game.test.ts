import { describe, expect, it, vi } from 'vitest';
import {
  createGame,
  movementIntervalMs,
  pause,
  restart,
  resume,
  start,
  tick,
  turn,
  type Direction,
  type GameState,
} from '../src/core/game';

const first = () => 0;
const last = () => 1 - Number.EPSILON;
const noDraw = () => {
  throw new Error('Unexpected random sample');
};

// Freeze every nested input so even temporary writes during a transition fail.
function frozen(state: GameState): GameState {
  state.snake.forEach((cell) => Object.freeze(cell));
  Object.freeze(state.snake);
  if (state.food) Object.freeze(state.food);
  return Object.freeze(state);
}

describe('round and food initialization', () => {
  it('creates a centered, right-facing ready round with fresh food', () => {
    expect(createGame(first)).toEqual({
      width: 20,
      height: 20,
      snake: [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 },
      ],
      direction: 'right',
      pendingDirection: null,
      score: 0,
      status: 'ready',
      food: { x: 0, y: 0 },
    });
    expect(createGame(last).food).toEqual({ x: 19, y: 19 });
  });

  it('assigns each equal-width sample bucket to a distinct unoccupied cell', () => {
    const cells = new Set<string>();
    for (let i = 0; i < 397; i++) {
      const { snake, food, width, height } = createGame(() => (i + 0.5) / 397);
      expect(food).not.toBeNull();
      expect(Number.isInteger(food?.x)).toBe(true);
      expect(Number.isInteger(food?.y)).toBe(true);
      expect(food?.x).toBeGreaterThanOrEqual(0);
      expect(food?.x).toBeLessThan(width);
      expect(food?.y).toBeGreaterThanOrEqual(0);
      expect(food?.y).toBeLessThan(height);
      expect(snake).not.toContainEqual(food);
      expect(food).toMatchObject({
        x: expect.any(Number),
        y: expect.any(Number),
      });
      cells.add(JSON.stringify(food));
    }
    expect(cells.size).toBe(397);
  });
});

describe('turns and movement', () => {
  it.each([
    ['right', 'left', 'up', 'down'],
    ['left', 'right', 'down', 'up'],
    ['up', 'down', 'left', 'right'],
    ['down', 'up', 'right', 'left'],
  ] as const)(
    'only accepts the first perpendicular turn when moving %s',
    (direction, reverse, a, b) => {
      const state = frozen({ ...start(createGame(first)), direction });
      for (const [accepted, ignored] of [
        [a, b],
        [b, a],
      ] as const) {
        const queued = frozen(
          turn(turn(turn(state, reverse), direction), accepted),
        );
        expect(queued.pendingDirection).toBe(accepted);
        expect(turn(queued, ignored)).toEqual(queued);
        expect(queued.direction).toBe(direction);
      }
    },
  );

  it('moves one cell, grows only on food, turns, then stops at the wall', () => {
    const ready = frozen(createGame(() => 208.5 / 397));
    expect(ready.food).toEqual({ x: 11, y: 10 });
    const sample = vi.fn(first);
    let state = frozen(tick(frozen(start(ready)), sample));
    expect(sample).toHaveBeenCalledTimes(1);
    expect(state.snake).toEqual([{ x: 11, y: 10 }, ...ready.snake]);
    expect(state.score).toBe(10);
    expect(state.food).toEqual({ x: 0, y: 0 });
    expect(movementIntervalMs(state.score)).toBe(190);
    state = frozen(tick(frozen(turn(state, 'up')), noDraw));
    expect(state.score).toBe(10);
    expect(state.food).toEqual({ x: 0, y: 0 });
    expect(state.snake).toEqual([
      { x: 11, y: 9 },
      { x: 11, y: 10 },
      { x: 10, y: 10 },
      { x: 9, y: 10 },
    ]);
    expect(state.pendingDirection).toBeNull();
    expect(state.direction).toBe('up');
    for (let y = 8; y >= 0; y--) {
      state = frozen(tick(state, noDraw));
      expect(state.snake[0]).toEqual({ x: 11, y });
    }
    expect(tick(state, noDraw)).toEqual({ ...state, status: 'gameOver' });
  });

  it.each<[Direction, number, number]>([
    ['left', 0, 10],
    ['right', 19, 10],
    ['up', 10, 0],
    ['down', 10, 19],
  ])('ends at the %s boundary without moving the snake', (direction, x, y) => {
    const state = frozen({
      ...start(createGame(first)),
      snake: [{ x, y }],
      direction,
    });
    expect(tick(state, noDraw)).toEqual({ ...state, status: 'gameOver' });
  });

  it('allows entering a departing tail but not an occupied body cell', () => {
    const snake = [
      { x: 1, y: 1 },
      { x: 2, y: 1 },
      { x: 2, y: 2 },
      { x: 1, y: 2 },
    ];
    const state = frozen({
      ...start(createGame(first)),
      direction: 'left',
      pendingDirection: 'down',
      snake,
    });
    expect(tick(state, noDraw).snake).toEqual([
      snake[3],
      ...snake.slice(0, -1),
    ]);
    const longer = frozen({ ...state, snake: [...snake, { x: 0, y: 2 }] });
    expect(tick(longer, noDraw)).toEqual({
      ...longer,
      status: 'gameOver',
      pendingDirection: null,
    });
  });
});

describe('lifecycle and speed', () => {
  it.each(['ready', 'running', 'paused', 'gameOver', 'won'] as const)(
    'honors commands from %s',
    (status) => {
      const state = frozen({
        ...createGame(first),
        status,
        pendingDirection: status === 'running' ? 'up' : null,
        food: status === 'won' ? null : { x: 1, y: 0 },
      });
      expect(start(state)).toEqual({
        ...state,
        status: status === 'ready' ? 'running' : status,
      });
      expect(pause(state)).toEqual(
        status === 'running'
          ? { ...state, status: 'paused', pendingDirection: null }
          : state,
      );
      expect(resume(state)).toEqual({
        ...state,
        status: status === 'paused' ? 'running' : status,
      });
      if (status !== 'running') {
        expect(tick(state, noDraw)).toEqual(state);
        expect(turn(state, 'up')).toEqual(state);
      }
      const changed = frozen({
        ...state,
        score: 100,
        direction: 'down',
        snake: [{ x: 3, y: 4 }],
      });
      const sample = vi.fn(last);
      expect(restart(changed, sample)).toEqual(start(createGame(last)));
      expect(sample).toHaveBeenCalledTimes(1);
    },
  );

  it.each([
    [0, 200],
    [10, 190],
    [120, 80],
    [130, 70],
    [140, 70],
  ])('uses the correct interval at score %i', (score, interval) => {
    expect(movementIntervalMs(score)).toBe(interval);
  });

  it('places food on the only remaining cell, then wins without drawing again', () => {
    // Trace a continuous snake back and forth along rows, leaving two cells ahead.
    const path = Array.from({ length: 400 }, (_, i) => {
      const y = Math.floor(i / 20);
      return { x: y % 2 === 0 ? i % 20 : 19 - (i % 20), y };
    });
    const nearFull = frozen({
      ...start(createGame(first)),
      snake: path.slice(2),
      direction: 'left',
      score: 3950,
      food: path[1],
    });
    const next = frozen(tick(nearFull, last));
    expect(next.food).toEqual(path[0]);
    expect(next.snake).toHaveLength(399);
    const won = frozen(tick(next, noDraw));
    expect(won).toMatchObject({
      snake: path,
      food: null,
      status: 'won',
      score: 3970,
    });
    expect(tick(won, noDraw)).toEqual(won);
  });
});
