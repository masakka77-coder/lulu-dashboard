# AI Collaboration Roles

These are working assignments, not claims of direct agent-to-agent communication.

| Role | Responsibility | Expected handoff |
|---|---|---|
| 후끼 (ChatGPT) | Product planning, requirement consistency, review, image generation and visual design, SKZ NEWS editorial review, final quality review | Update decisions/status/task board; provide approved copy and design specs |
| Codex / implementation agent | Inspect and modify repository code, run tests, report exact changed files and evidence | Commit on feature branch; update status, task board, changelog |
| 카키군 (Gemini) | Coffee/barista reference content; research official SKZ news and provide source-backed text; recipe technical input | Structured Markdown/JSON/text with source links and date |
| 데니 (Claude) | Separate LibreOffice Calc household ledger, monthly income/expense analysis | Keep ledger separate; provide summaries without importing private ledger data into this repository |
| User | Final decision-maker and approval for risky changes, merges, and deployments | Approve/reject proposals and release actions |

## Handoff rules
- Agents must not assume another agent has seen a chat message.
- Every cross-agent request must be written into `TASK_BOARD.md` or a linked task document.
- Every completed task must report exact files changed, tests run, results, and remaining risks.
- Never claim that an agent has directly messaged or coordinated with another agent unless a real communication mechanism was used.
