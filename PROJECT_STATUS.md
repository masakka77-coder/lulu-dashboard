# Project Status

Last initialized: 2026-12-04
Repository: `masakka77-coder/lulu-dashboard`
Workroom branch: `ai-collab-workroom`
Default branch: `main` (do not work directly on it)

## Known project context
- Project: phone-first PWA personal dashboard.
- A Cloudflare Pages test deployment has previously been used: `https://lulu-life-dashboard-test.pages.dev/`.
- The app has used browser localStorage for records. Cross-device sync is not established.
- Previous test notes reported offline use and selected local persistence checks. These are historical reports, not a fresh verification of the current repository or deployment.
- The current live deployment's headers/CSP, manifest/service-worker update behavior, and complete deployed regression status are not verified in this workroom.
- Production deployment is not authorized by this file.

## Product direction
- Home screen title/concept: MY DAILY PAPER.
- Public-safe home content: today's schedule, SKZ NEWS preview, daily fortune (entertainment only), and mail briefing status/count only.
- Do not show private welfare, self-sufficiency income/work details, savings-account details, diary text, or private mail contents on the home screen.
- Keep detailed management functions in their own menus.
- Maintain compact mobile-first layout and existing visual identity.

## Menu scope (approved direction)
1. Calendar
2. Memo / Diary
3. Self-sufficiency Work Management
4. Welfare Management
5. Hope Savings Account
6. Mail Management
7. Coffee Notes
8. Lulu Signature Recipes
9. Photo Zone / Album
10. SKZ NEWS

The bottom navigation should remain compact (proposed: Home, Calendar, Memo, Work, All). Full menu access can be grouped under “All”.

## Separate tools
- Household ledger remains a separate LibreOffice Calc file.
- Dashboard may provide a shortcut/link to open the ledger, but must not import, duplicate, or synchronize ledger data.

## Current workroom state
- This branch initializes shared collaboration documents only.
- No application source code has been changed by this workroom initialization.
- No deployment has been performed.
- Next step: inspect the current repository against the approved product direction and update this file with verified findings.
