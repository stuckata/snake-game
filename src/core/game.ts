export type Position = Readonly<{ x: number; y: number }>;
export type Direction = 'up' | 'down' | 'left' | 'right';
export type GameState = Readonly<{
  width: number;
  height: number;
  snake: readonly Position[];
  direction: Direction;
  pendingDirection: Direction | null;
  food: Position | null;
  score: number;
  status: 'ready' | 'running' | 'paused' | 'gameOver' | 'won';
}>;

const boardSize = 20;
const pointsPerFood = 10;
const offsets: Record<Direction, Position> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

function placeFood(
  width: number,
  height: number,
  snake: readonly Position[],
  random: () => number,
): Position | null {
  const occupied = new Set(snake.map(({ x, y }) => y * width + x));
  const free: Position[] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!occupied.has(y * width + x)) free.push({ x, y });
    }
  }
  return free.length ? free[Math.floor(random() * free.length)] : null;
}

export function createGame(random: () => number): GameState {
  const snake = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 },
  ];
  return {
    width: boardSize,
    height: boardSize,
    snake,
    direction: 'right',
    pendingDirection: null,
    food: placeFood(boardSize, boardSize, snake, random),
    score: 0,
    status: 'ready',
  };
}

export function start(state: GameState): GameState {
  return state.status === 'ready' ? { ...state, status: 'running' } : state;
}

export function pause(state: GameState): GameState {
  return state.status === 'running'
    ? { ...state, status: 'paused', pendingDirection: null }
    : state;
}

export function resume(state: GameState): GameState {
  return state.status === 'paused' ? { ...state, status: 'running' } : state;
}

export function restart(_state: GameState, random: () => number): GameState {
  return start(createGame(random));
}

export function turn(state: GameState, direction: Direction): GameState {
  if (state.status !== 'running' || state.pendingDirection !== null)
    return state;
  // Both reversal and continuing straight stay on the current axis.
  if (Math.abs(offsets[state.direction].x) === Math.abs(offsets[direction].x))
    return state;
  return { ...state, pendingDirection: direction };
}

export function tick(state: GameState, random: () => number): GameState {
  if (state.status !== 'running') return state;
  const direction = state.pendingDirection ?? state.direction;
  const offset = offsets[direction];
  const x = state.snake[0].x + offset.x;
  const y = state.snake[0].y + offset.y;
  const grows = state.food?.x === x && state.food.y === y;
  const retained = grows ? state.snake : state.snake.slice(0, -1);
  if (
    x < 0 ||
    y < 0 ||
    x >= state.width ||
    y >= state.height ||
    retained.some((cell) => cell.x === x && cell.y === y)
  ) {
    return { ...state, status: 'gameOver', pendingDirection: null };
  }
  const snake = [{ x, y }, ...retained];
  const food = grows
    ? placeFood(state.width, state.height, snake, random)
    : state.food;
  return {
    ...state,
    snake,
    food,
    direction,
    pendingDirection: null,
    score: state.score + (grows ? pointsPerFood : 0),
    status: food === null ? 'won' : 'running',
  };
}

export function movementIntervalMs(score: number): number {
  return Math.max(70, 200 - (score / pointsPerFood) * 10);
}
