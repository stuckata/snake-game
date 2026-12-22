# Snake Game

A small browser-based Snake game built with Vanilla TypeScript and Vite. The
project is currently at the initialization stage; gameplay is not implemented
yet.

## Prerequisites

- Node.js 24 LTS (see `.nvmrc`).
- npm (included with Node.js).
- A modern browser.

## Local development

Run these commands in PowerShell, Command Prompt, or a terminal:

```sh
git clone https://github.com/stuckata/snake-game.git
cd snake-game
npm ci
npm run dev
```

Open the local URL printed by Vite (normally http://localhost:5173).
Press Ctrl+C to stop the server. If PowerShell blocks the npm script, run the
same commands with `npm.cmd` instead of `npm`.

## Quality checks

```sh
npm run typecheck
npm run lint
npm run format:check
npm run test
npm run build
```

Use `npm run test:watch` during development and `npm run format` to format
the source and configuration files. Approved project documentation is excluded
from automatic formatting to avoid unrelated edits.

Run `npm run preview` after building to serve the production build locally.

## Project documentation

- [Agent instructions](AGENTS.md)
- [Product specification](docs/SPECIFICATION.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Test plan](docs/TEST_PLAN.md)
