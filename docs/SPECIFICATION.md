# Snake — product specification

Status: proposed MVP baseline, pending owner approval.

## Goal and scope
A classic single-player Snake game playable in a modern desktop or mobile browser without an account, backend or installation for the player. Use a simple retro-inspired visual style. Multiplayer, online leaderboards, accounts, sound and alternative game modes are out of scope.

## Rules and acceptance criteria
| ID | Requirement |
|---|---|
| F01 | The board is a 20 × 20 grid. Start with a three-cell snake centered approximately on the board, facing right. |
| F02 | Start begins automatic movement; each tick advances the head exactly one cell. |
| F03 | Arrow keys, WASD and touch swipes control direction. Reject reversal relative to the direction of the last completed move; accept at most one valid turn per tick. |
| F04 | Exactly one food item occupies a uniformly selected free cell while a round is active. Never place food on the snake. |
| F05 | Eating food grows the snake by one cell; otherwise its tail moves away. |
| F06 | Each food adds 10 points. A new round starts at zero. |
| F07 | Start at 200 ms per tick; reduce the interval by 10 ms per food, to a minimum of 70 ms. |
| F08 | Moving outside the board ends the round. No wraparound. |
| F09 | Moving into the body ends the round, except entering the tail cell when that cell is vacated in the same tick. |
| F10 | Provide Start, Pause, Resume and Restart. Pausing freezes movement; resuming waits one full tick. Restart resets the round and starts it immediately. |
| F11 | Display current score and best score. Persist the best score locally across reloads when browser storage is available; storage failures must not prevent play. |
| F12 | Fit the board to the viewport while preserving square cells. Touch swipes work on the board without scrolling it during play. |
| F13 | Filling the board wins the round. Stop movement and do not generate further food. |

## Lifecycle
States: ready, running, paused, gameOver, won. Initial load is ready. Start is valid from ready; pause from running; resume from paused; restart from any state. Other lifecycle actions are ignored. Terminal states do not advance. Direction input outside running is ignored. Clear pending input on pause and restart. Automatically pause when the document becomes hidden; require explicit resume.

## UI
Show board, current score, best score, state feedback and relevant controls. Use readable contrast, labeled buttons, keyboard-operable controls and visible focus. Prevent default browser behavior only for handled game inputs where appropriate. No external assets are required.

## Proposed defaults
Grid size, initial length, scoring, speed curve, retro styling, one-turn-per-tick policy and auto-pause are proposed decisions, not previously confirmed requirements. Change them only through an approved specification update.
