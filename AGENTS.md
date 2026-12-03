# Shared AI Workroom Rules

This repository is the shared source of truth for the Lulu Dashboard project.

## Mandatory workflow
1. Read this file, `PROJECT_STATUS.md`, `DECISIONS.md`, and `TASK_BOARD.md` before starting work.
2. Treat `DECISIONS.md` as binding user-approved decisions. Do not silently reverse them.
3. Update `TASK_BOARD.md` before beginning a substantial task: set an owner, scope, status, and expected output.
4. Work only on a dedicated feature branch. Never push directly to `main`.
5. Do not deploy, publish, merge, or change production/test hosting settings unless the user explicitly approves that exact action.
6. Preserve existing working features and assets. Make the smallest change that meets the task.
7. Do not claim a test passed unless it was actually run. Record test environment, steps, and result.
8. After work, update `PROJECT_STATUS.md`, `TASK_BOARD.md`, and `CHANGELOG.md` with what changed, what was tested, and what remains.
9. If a task conflicts with a recorded decision or requires destructive/irreversible action, stop and ask the user.
10. Do not invent missing project facts. Mark unknowns as `미확인`.

## Data and security
- This repository is currently public. Never commit personal, welfare, financial, medical, mail, account, address, or other private user data.
- Use synthetic test data only.
- The deployed PWA has historically used browser-local storage; do not assume cross-device synchronization or authentication exists without verifying the current code.
- Do not add secrets, API keys, access tokens, credentials, or private exports to Git.
- Keep the household ledger separate from the dashboard. Do not import or synchronize ledger contents.

## Collaboration protocol
- The repository files are the shared handoff mechanism; AI agents do not have a guaranteed direct chat channel with one another.
- Write handoffs as concrete tasks in `TASK_BOARD.md`, including file paths and acceptance criteria.
- Put durable user decisions in `DECISIONS.md`; put progress in `PROJECT_STATUS.md`; put completed changes in `CHANGELOG.md`.
- Do not overwrite another agent's unfinished work. Check branch and recent commits before editing.
- If two agents disagree, record both positions and request user arbitration. The user is the final approver.

## Project scope
The project is a phone-first personal dashboard. The visual direction is a calm cream/pastel editorial newspaper style. Preserve existing cat artwork, logo, typography, and visual assets unless the user approves a redesign.
