# Snake Game

A playable browser Snake game built with TypeScript and Vite. Select **Start**
and steer with the arrow keys or WASD, or swipe the board on a touchscreen.
Each food grows the snake, adds 10 points to the displayed score, and increases
speed until the maximum speed is reached. Hit a wall or your body for **Game
Over**; fill the board for **Victory**.

Use **Pause** and **Resume** to take a break, or **Restart** to begin a fresh
round. Hiding the browser tab pauses play automatically; select **Resume** when
you return.

Your best score updates as you play and survives restarts. When browser storage
is available, it also survives reloads on the same origin. If saving fails,
your record is still tracked until you leave or reload the page.

Expected deployment URL: <https://stuckata.github.io/snake-game/> (not yet
deployed).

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

Run `npm run preview` after building to serve the production build locally at
http://localhost:4173/.

## GitHub Pages deployment

The site is hosted on GitHub Pages from the production `dist/` build. Local
builds use the root path; CI builds use `/snake-game/`. To reproduce the Pages
path locally, stop any existing preview server and run:

```powershell
$env:VITE_BASE_PATH = '/snake-game/'
npm run build
npm run test:e2e
Remove-Item Env:VITE_BASE_PATH
```

Playwright starts the production preview at the repository path. To inspect it
manually, set `$env:VITE_BASE_PATH = '/snake-game/'` and run `npm run preview`
in that terminal, then open http://localhost:4173/snake-game/. Before the first deployment, a repository
admin must set **Settings → Pages → Build and deployment → Source** to **GitHub
Actions**. The CI workflow runs the quality checks and browser
tests, uploads the verified build, then deploys only after successful checks
on a push to `main`. Pull requests and feature branches never deploy. A failed
check blocks deployment; a failed deployment is visible in Actions and can be
retried after resolving the cause.

To roll back a bad release, submit a reviewed revert PR to `main` for the
offending change. The successful main-branch workflow will rebuild and publish
the restored version. No deployment secrets or personal access token are
required. WebKit tests pass in Linux CI; local Windows Playwright may lack its
required WebKit runtime libraries.

## End-to-end tests

Build the production app, install Playwright's browser engines, and run the
browser suite:

```sh
npm run build
npx playwright install chromium firefox webkit
npm run test:e2e
```

Chromium runs the full suite, including mobile touch and 320px/375px layouts.
Firefox and WebKit run representative keyboard and persistence journeys. For
interactive debugging, run `npm run test:e2e -- --debug`. CI uploads the
Playwright report and traces when a check fails. The visibility scenario uses a
deterministic simulated `visibilitychange` event because reliable real tab
switching is unavailable in headless CI.

## Project documentation

- [Agent instructions](AGENTS.md)
- [Product specification](docs/SPECIFICATION.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Test plan](docs/TEST_PLAN.md)
