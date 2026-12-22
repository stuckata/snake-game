import './style.css';
import { createGame, type GameState } from './core/game';
import { createGameLoop } from './game-loop';
import { bindInput } from './input';
import { renderGame } from './renderer';
import { createBestScore } from './storage';

const canvas = document.querySelector('canvas')!;
const score = document.querySelector('#score')!;
const bestScore = document.querySelector('#best-score')!;
const tracker = createBestScore(() => window.localStorage);
const status = document.querySelector('#status')!;
const start = document.querySelector<HTMLButtonElement>('#start')!;
const pause = document.querySelector<HTMLButtonElement>('#pause')!;
const resume = document.querySelector<HTMLButtonElement>('#resume')!;
const restart = document.querySelector<HTMLButtonElement>('#restart')!;
const labels = {
  ready: 'Ready',
  running: 'Playing',
  paused: 'Paused',
  gameOver: 'Game Over',
  won: 'Victory',
};
const initial = createGame(Math.random);
let displayed: GameState | undefined;
function display(state: GameState) {
  if (state.snake !== displayed?.snake || state.food !== displayed?.food)
    renderGame(canvas, state);
  if (state.score !== displayed?.score) {
    score.textContent = String(state.score);
    bestScore.textContent = String(tracker.record(state.score));
  }
  if (state.status !== displayed?.status) {
    status.textContent = labels[state.status];
    start.disabled = state.status !== 'ready';
    pause.disabled = state.status !== 'running';
    resume.disabled = state.status !== 'paused';
    canvas.classList.toggle('playing', state.status === 'running');
    input.clearGesture();
  }
  displayed = state;
}
const loop = createGameLoop(initial, Math.random, display);
const input = bindInput(
  canvas,
  () => loop.getState().status === 'running',
  loop.turn,
);
const events = new AbortController();
const options = { signal: events.signal };
start.addEventListener('click', loop.start, options);
pause.addEventListener('click', loop.pause, options);
resume.addEventListener('click', loop.resume, options);
restart.addEventListener(
  'click',
  () => {
    input.clearGesture();
    loop.restart();
  },
  options,
);
document.addEventListener(
  'visibilitychange',
  () => {
    input.clearGesture();
    if (document.hidden) loop.pause();
  },
  options,
);
const redraw = () => renderGame(canvas, loop.getState());
const observer = new ResizeObserver(redraw);
observer.observe(canvas);
window.addEventListener('resize', redraw, options);
display(initial);
if (import.meta.hot)
  import.meta.hot.dispose(() => {
    observer.disconnect();
    events.abort();
    input.dispose();
    loop.dispose();
  });
