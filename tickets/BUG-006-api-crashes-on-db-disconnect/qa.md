# BUG-006-QA: Verify the API survives database restarts

| Field | Value |
|-------|-------|
| Parent | [BUG-006](ticket.md) |
| Depends on | [BUG-006-DEV](dev.md) Done |
| Status | Pass |
| Verified at SHA | `19be1c5` |

## Results (live dev stack)

| Step | AC | Observed | Evidence |
|------|----|----------|----------|
| 1 | AC1 | `GET /palindromes` (leaves an idle pooled connection), then `docker restart -t 0 palindrome-postgres`: `/health` → 200 `{"ok":true}`; backend process alive; log: `Postgres connection error (the pool will reconnect): error: terminating connection due to administrator command`. During intake the same steps killed the API | shell, dev log |
| 2 | AC2 | `docker stop`: `/health` → 503 `{"error":"Database unavailable."}` in 0.01 s; `/palindromes` → 503 in 0.01 s | shell |
| 3 | AC3 | `docker start`, healthy: `/health` 200, `/palindromes` 200, no API restart | shell |
| 4 | AC4 | `/health` distinguishes "API up, DB down" (503) from healthy (200) | steps 2–3 |
| 5 | AC2 | Browser with the database stopped: verified under BUG-009, which owns how the UI presents a failed load | BUG-009 QA |

## Verdict

**Pass** at `19be1c5` (step 5 completes under BUG-009).

## Re-verification history

| Date | SHA | Reason | Result |
|------|-----|--------|--------|
| 2026-12-11 | `19be1c5` | Initial | Pass |
