# BUG-006-QA: Verify the API survives database restarts

| Field | Value |
|-------|-------|
| Parent | [BUG-006](ticket.md) |
| Depends on | [BUG-006-DEV](dev.md) Done |
| Status | Pass |
| Verified at SHA | `07c3c28` |

## Results (live dev stack)

| Step | AC | Observed | Evidence |
|------|----|----------|----------|
| 1 | AC1 | `GET /palindromes` (leaves an idle pooled connection), then `docker restart -t 0 palindrome-postgres`: `/health` → 200 `{"ok":true}`; backend process alive; log: `Postgres connection error (the pool will reconnect): error: terminating connection due to administrator command`. During intake the same steps killed the API | shell, dev log |
| 2 | AC2 | `docker stop`: `/health` → 503 `{"error":"Database unavailable."}` in 0.01 s; `/palindromes` → 503 in 0.01 s | shell |
| 3 | AC3 | `docker start`, healthy: `/health` 200, `/palindromes` 200, no API restart | shell |
| 4 | AC4 | `/health` distinguishes "API up, DB down" (503) from healthy (200) | steps 2–3 |
| 5 | AC2 | Browser with the database stopped (at `e12411a`): the list card shows "Couldn't load saved palindromes. Database unavailable." with Retry; after `docker start`, Retry restores the list without restarting the API | [BUG-009 QA](../BUG-009-frontend-error-states/qa.md) |

## Verdict

**Pass** at `19be1c5`; step 5 verified at `e12411a`.

## Re-verification history

| Date | SHA | Reason | Result |
|------|-----|--------|--------|
| 2026-12-11 | `19be1c5` | Initial | Pass |
| 2026-12-11 | `e12411a` | Step 5 (browser during outage) after BUG-009 | Pass |
| 2026-12-11 | `07c3c28` | Final regression sweep (Phase 7) | Pass: `npm run verify:all` (205 backend, 123 frontend, 32 rule, 32 E2E); [CI](https://github.com/jaeming/bdx-takehome/actions/runs/48888431217) green; live UI/API checks of the review fixes |
