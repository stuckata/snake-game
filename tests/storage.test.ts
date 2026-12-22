import { expect, it, vi } from 'vitest';
import { createGame, restart, start, tick } from '../src/core/game';
import { createBestScore } from '../src/storage';

const key = 'snake.bestScore.v1';

function memoryStorage(initial: string | null = null) {
  const entries = new Map<string, string>();
  if (initial !== null) entries.set(key, initial);
  return {
    getItem: vi.fn((name: string) => entries.get(name) ?? null),
    setItem: vi.fn((name: string, value: string) => {
      entries.set(name, value);
    }),
  };
}

it.each([0, 17, Number.MAX_SAFE_INTEGER])(
  'restores valid score %i',
  (score) => {
    expect(
      createBestScore(() => memoryStorage(String(score))).getBestScore(),
    ).toBe(score);
  },
);

it.each([
  null,
  '',
  '  ',
  '1 ',
  '1\n',
  '-5',
  '2.5',
  '+10',
  '1e2',
  '01',
  'abc',
  'NaN',
  'Infinity',
  '9007199254740992',
])('defaults to zero for stored value %j', (raw) => {
  const storage = memoryStorage(raw);
  expect(createBestScore(() => storage).getBestScore()).toBe(0);
  expect(storage.setItem).not.toHaveBeenCalled();
});

it.each([
  Number.NaN,
  Number.POSITIVE_INFINITY,
  Number.NEGATIVE_INFINITY,
  -1,
  1.5,
  Number.MAX_SAFE_INTEGER + 1,
])(
  'ignores invalid score input %s without changing or saving the best',
  (score) => {
    const storage = memoryStorage('42');
    const tracker = createBestScore(() => storage);

    expect(tracker.record(score)).toBe(42);
    expect(tracker.getBestScore()).toBe(42);
    expect(storage.setItem).not.toHaveBeenCalled();
  },
);

it('reads once and writes only strictly higher records', () => {
  const storage = memoryStorage('17');
  const tracker = createBestScore(() => storage);
  expect([17, 0, 18, 18, 20].map((score) => tracker.record(score))).toEqual([
    17, 17, 18, 18, 20,
  ]);
  expect(storage.getItem.mock.calls).toEqual([[key]]);
  expect(storage.setItem.mock.calls).toEqual([
    [key, '18'],
    [key, '20'],
  ]);
  expect(createBestScore(() => storage).getBestScore()).toBe(20);
});

it('tracks records when the storage getter throws', () => {
  const tracker = createBestScore(() => {
    throw new Error('Access denied');
  });
  expect(tracker.getBestScore()).toBe(0);
  expect(tracker.record(10)).toBe(10);
  expect(tracker.record(0)).toBe(10);
});

it('starts at zero if reading fails and can still save a later record', () => {
  const storage = memoryStorage();
  storage.getItem.mockImplementationOnce(() => {
    throw new Error('Read failed');
  });
  const tracker = createBestScore(() => storage);
  expect(tracker.getBestScore()).toBe(0);
  expect(tracker.record(10)).toBe(10);
  expect(storage.setItem).toHaveBeenCalledWith(key, '10');
});

it('retains a failed save in memory and attempts persistence only for the next improvement', () => {
  const storage = memoryStorage();
  storage.setItem.mockImplementationOnce(() => {
    throw new Error('Quota exceeded');
  });
  const tracker = createBestScore(() => storage);
  expect(tracker.record(10)).toBe(10);
  expect(tracker.getBestScore()).toBe(10);
  tracker.record(10);
  tracker.record(0);
  expect(storage.setItem).toHaveBeenCalledTimes(1);
  expect(tracker.record(20)).toBe(20);
  expect(storage.setItem.mock.calls).toEqual([
    [key, '10'],
    [key, '20'],
  ]);
  expect(createBestScore(() => storage).getBestScore()).toBe(20);
});

it('keeps the session best when restarting a scoring round', () => {
  const tracker = createBestScore(() => memoryStorage());
  const random = () => 0;
  const scored = tick(
    start({ ...createGame(random), food: { x: 11, y: 10 } }),
    random,
  );
  expect(tracker.record(scored.score)).toBe(10);
  const next = restart(scored, random);
  expect(next.score).toBe(0);
  expect(tracker.record(next.score)).toBe(10);
});
