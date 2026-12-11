# BUG-006-QA: Verify the API survives database restarts

| Field | Value |
|-------|-------|
| Parent | [BUG-006](ticket.md) |
| Depends on | [BUG-006-DEV](dev.md) Done |
| Status | Blocked |
| Verified at SHA | — |

## Script

| Step | AC | Action | Expected |
|------|----|--------|----------|
| 1 | AC1 | `curl` list, then `docker restart -t 0 palindrome-postgres` within 10 s | API process still running; pool error logged |
| 2 | AC2 | `docker stop palindrome-postgres`; `curl` list and `/health` | 503 `{ error }` for both, promptly |
| 3 | AC3 | `docker start` and wait healthy; `curl` list | 200 |
| 4 | AC2 | chrome-devtools: with DB stopped, load the app | error shown, not "No palindromes saved yet." (after BUG-009) |
| 5 | — | Restore stack | healthy |

## Results

| Step | Observed | Evidence |
|------|----------|----------|

## Verdict

Pending.

## Re-verification history

| Date | SHA | Reason | Result |
|------|-----|--------|--------|
