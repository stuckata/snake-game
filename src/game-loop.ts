import * as core from './core/game';

export function createGameLoop(
  initialState: core.GameState,
  random: () => number,
  onChange: (state: core.GameState) => void,
) {
  let state = initialState;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let generation = 0;
  let disposed = false;

  function cancel() {
    generation++;
    clearTimeout(timer);
    timer = undefined;
  }

  function schedule() {
    if (state.status !== 'running') return;
    const token = generation;
    timer = setTimeout(() => {
      if (token !== generation) return;
      update(core.tick(state, random));
    }, core.movementIntervalMs(state.score));
  }

  function update(next: core.GameState, resetTimer = true) {
    if (disposed || next === state) return;
    state = next;
    if (resetTimer) {
      cancel();
      schedule();
    }
    onChange(state);
  }

  schedule();
  return {
    getState: () => state,
    start: () => update(core.start(state)),
    pause: () => update(core.pause(state)),
    resume: () => update(core.resume(state)),
    restart: () => {
      if (!disposed) update(core.restart(state, random));
    },
    turn: (direction: core.Direction) =>
      update(core.turn(state, direction), false),
    dispose: () => {
      disposed = true;
      cancel();
    },
  };
}
