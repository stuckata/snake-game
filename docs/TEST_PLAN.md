# Test plan

Status: approved MVP test plan; game implementation and execution of these scenarios are pending.

## Strategy
Use Vitest for deterministic rule and multi-tick tests; use Playwright for a small set of real-browser user flows. Inject randomness and control scheduling with fake timers in integration tests. Avoid real sleeps and assertions tied to private implementation details. Use fixed states for edge cases and test through public transitions.

## Unit and integration scenarios
| ID | Requirements | Expected behavior |
|---|---|---|
| T01 | F01, F06, F10 | Initial state has three valid cells, zero score, right direction and ready status. |
| T02 | F02, F05 | Normal tick advances one cell, vacates tail, preserves length. |
| T03 | F03 | Each perpendicular turn is accepted; direct reversal is ignored. |
| T04 | F03 | Two rapid valid turns before one tick cannot cause a reversal; invalid input does not consume the valid-turn slot. |
| T05 | F04–F06 | Eating grows by one, adds 10 points and places food on a free cell. |
| T06 | F04 | With one free cell, food selection terminates and selects it. |
| T07 | F07 | Interval decreases per food and never falls below 70 ms. |
| T08 | F08 | Crossing each of the four boundaries ends the round. |
| T09 | F09 | Entering an occupied non-tail cell ends the round. |
| T10 | F09 | Entering the departing tail on a non-growth tick is legal. |
| T11 | F10 | Ready, paused and terminal states do not advance; invalid lifecycle actions are ignored. |
| T12 | F10 | Resume waits one full interval; restart resets score, snake, food, speed and pending turn. |
| T13 | F10 | Repeated lifecycle commands never create duplicate timers; stale timers cannot advance a restarted round. |
| T14 | F11 | Best score increases only when exceeded; missing, malformed or unavailable storage is handled safely. |
| T15 | F13 | Eating the final free cell wins; food becomes null and scheduling stops. |
| T16 | F02–F10 | Deterministic multi-tick sequence verifies turns, growth, scoring and terminal behavior. |
| T17 | F03, F10 | Direction input outside running is ignored; pause clears pending input. |

## Browser scenarios
| ID | Requirements | Expected behavior |
|---|---|---|
| E01 | F01–F03 | Page loads, Start works, keyboard turns change movement. |
| E02 | F10 | Pause freezes the board; Resume and Restart work; hiding the document pauses play. |
| E03 | F06, F08, F10 | A controlled round updates score, reaches Game Over and can restart. |
| E04 | F11 | Best score survives reload on the same origin. |
| E05 | F12 | Mobile viewport fits the board; swipe turns the snake; controls remain usable. |
| E06 | UI | Buttons have accessible names and keyboard focus; state and scores are visible. |

Use a deterministic browser fixture or controlled clock where necessary; do not expose test-only controls in the production UI. Assert observable state, not fragile pixel-perfect screenshots.

## Manual smoke checks
Play in desktop Chromium and a mobile-sized viewport; verify visual clarity, responsive sizing, controls and game-over/restart. Check Firefox and Safari when available; disclose untested browsers.

## Exit criteria
All approved MVP requirements have verification coverage. Automated checks and production build pass; manual smoke checks are recorded; any skipped checks or known defects are reported. Coverage percentages are diagnostic, not a substitute for meaningful assertions.
