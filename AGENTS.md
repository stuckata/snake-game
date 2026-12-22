# Agent instructions

## Purpose
Build a small, maintainable browser Snake game. Prefer the simplest solution that satisfies the approved requirements.

## Sources of truth
- `docs/SPECIFICATION.md`: product behavior and acceptance criteria.
- `docs/ARCHITECTURE.md`: technical decisions and boundaries.
- `docs/TEST_PLAN.md`: verification strategy.
- This file governs agent workflow. If documents conflict, report the conflict and request clarification before implementing affected behavior.

## Workflow
1. Explore: inspect repository instructions, relevant code, tests, git status and existing changes. Do not modify files during exploration.
2. Propose: describe scope, affected files, assumptions, risks and tests. Obtain approval before implementation unless the user explicitly authorizes implementation of that scope.
3. Implement: make the smallest coherent change. Preserve unrelated work. Do not expand scope without approval.
4. Verify: run relevant tests, type checking, lint and build where configured; review the diff. Run browser tests for affected user flows when available.
5. Report: summarize changes, verification results, skipped checks, blockers and deviations. Never claim a check passed unless it ran successfully.

## Engineering rules
- Use TypeScript strict mode. Prefer plain functions and types; introduce classes or interfaces only when they simplify an actual problem.
- Keep game rules independent of DOM, Canvas, timers and browser storage.
- Keep randomness and time controllable in tests through small function parameters or explicit inputs.
- Avoid frameworks, speculative abstractions, unnecessary dependencies and unrelated refactoring.
- Use descriptive names, small cohesive functions and comments explaining non-obvious decisions rather than restating code.
- Add or update tests for behavior changes and bug fixes. Do not weaken assertions to make tests pass.
- Update affected documentation when approved behavior or architecture changes.
- Never add secrets, generated build output or dependency directories to Git.

## Git and approvals
Do not commit, push, create branches, open pull requests, deploy or perform destructive operations unless explicitly authorized. Never overwrite unrelated user changes. Report the working tree status and proposed next action.

## Definition of done
Approved acceptance criteria are met; relevant checks pass or limitations are disclosed; diff is scoped; documentation is consistent; no known regressions are concealed.
