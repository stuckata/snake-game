import type { GameState } from './core/game';

export function renderGame(canvas: HTMLCanvasElement, state: GameState) {
  const size = Math.round(
    canvas.getBoundingClientRect().width * window.devicePixelRatio,
  );
  if (!size) return;
  if (canvas.width !== size || canvas.height !== size) {
    canvas.width = size;
    canvas.height = size;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const cell = size / state.width;
  ctx.setTransform(cell, 0, 0, cell, 0, 0);
  ctx.fillStyle = '#172d29';
  ctx.fillRect(0, 0, state.width, state.height);
  ctx.fillStyle = '#30453c';
  for (let y = 1; y < state.height; y++)
    for (let x = 1; x < state.width; x++)
      ctx.fillRect(x - 0.035, y - 0.035, 0.07, 0.07);
  state.snake.forEach(({ x, y }, index) => {
    ctx.fillStyle = index === 0 ? '#e2ff99' : '#9ccd70';
    ctx.fillRect(x + 0.04, y + 0.04, 0.92, 0.92);
  });
  const head = state.snake[0];
  ctx.fillStyle = '#172d29';
  ctx.fillRect(head.x + 0.37, head.y + 0.37, 0.26, 0.26);
  if (state.food) {
    ctx.fillStyle = '#ff997c';
    ctx.beginPath();
    ctx.arc(state.food.x + 0.5, state.food.y + 0.5, 0.37, 0, Math.PI * 2);
    ctx.fill();
  }
}
