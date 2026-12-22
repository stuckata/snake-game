const key = 'snake.bestScore.v1';
type ScoreStorage = Pick<Storage, 'getItem' | 'setItem'>;

export function createBestScore(getStorage: () => ScoreStorage) {
  let storage: ScoreStorage | undefined;
  let best = 0;
  try {
    storage = getStorage();
    const raw = storage.getItem(key);
    if (raw !== null && /^(0|[1-9][0-9]*)$/.test(raw)) {
      const score = Number(raw);
      if (Number.isSafeInteger(score)) best = score;
    }
  } catch {
    // Play starts at zero if the browser blocks storage access or reads.
  }

  return {
    getBestScore: () => best,
    record(score: number) {
      if (!Number.isSafeInteger(score) || score <= best) return best;
      best = score;
      try {
        storage?.setItem(key, String(score));
      } catch {
        // The session record still counts even when it cannot be saved.
      }
      return best;
    },
  };
}
