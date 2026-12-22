# Architecture

Status: approved MVP baseline.

## Stack
TypeScript (strict), HTML, CSS, HTML5 Canvas, Vite, Node.js 24 LTS and npm. Vitest for logic tests; Playwright for browser tests; ESLint and Prettier for code quality. GitHub Actions for CI; GitHub Pages as a proposed static hosting target. No backend, framework, database or container required.

## Minimal structure
```text
src/
  core/game.ts       # state, rules and transitions
  game-loop.ts       # scheduling and lifecycle integration
  renderer.ts        # canvas drawing
  input.ts           # keyboard and touch mapping
  storage.ts         # best-score persistence
  main.ts            # composition and DOM controls
  style.css
 tests/              # unit/integration and e2e tests
```
Start with these responsibilities, not mandatory file counts. Split modules only when readability or a real extension requires it.

## Core design
Represent coordinates as integer grid positions, direction as a finite union, and snake as an ordered array (head first). Game state contains board dimensions, snake, direction, pending turn, food (nullable), score and lifecycle state. Use explicit state transitions and small functions such as `createGame`, `turn`, `tick`, `pause`, `resume`. Prefer immutable transitions where they keep logic straightforward. No inheritance or dependency injection framework.

A tick computes the next head, checks boundaries, determines growth, checks collision against the relevant occupied cells (excluding a departing tail), updates the snake and score, and selects new food or marks victory. Enumerate free cells and select one using an injected random function; this terminates even on a nearly full board. On a 400-cell board, linear scans are sufficient. Keep rules and configuration in the core; no duplicate rules in the UI.

## Browser integration
Input maps browser events to game commands. The game loop owns a single scheduled timeout and advances only while running; cancel it on pause, restart or terminal state. Schedule the next tick using the current interval. Render the resulting state after transitions; no separate animation loop is needed. The renderer never mutates game state. Storage reads/writes a versioned best-score key and handles invalid data and storage exceptions. The composition root coordinates rendering, controls and persistence. Canvas scales to its displayed size and device pixel ratio.

## Extension strategy
Keep browser APIs at the boundary. Add new modes, configurable boards or remote scores only when requested. Existing modules can evolve without introducing plugin systems, event buses, repositories or generic engines now.

## Development and CI
Proposed npm scripts: `dev`, `test` (one-shot), `test:watch`, `test:e2e`, `typecheck`, `lint`, `format:check`, `build`, `preview`. Commit the npm lockfile; use `npm ci` in CI. CI should run typecheck, lint, formatting check, unit/integration tests, build and Chromium E2E tests. Configure Vite base path for GitHub Pages repository hosting if deployment is approved. No deployment until explicitly authorized.
