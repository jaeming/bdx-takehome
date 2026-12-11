# TASK-007-QA: Verify localhost-only exposure

| Field | Value |
|-------|-------|
| Parent | [TASK-007](ticket.md) |
| Depends on | [TASK-007-DEV](dev.md) Done |
| Status | Blocked |
| Verified at SHA | — |

## Script

| Step | AC | Action | Expected |
|------|----|--------|----------|
| 1 | AC1 | `curl` preflight from `https://evil.example` | no allow-origin header |
| 2 | AC1 | `curl` preflight from `http://localhost:3000` | allowed |
| 3 | AC2 | `lsof -nP -iTCP:3001 -sTCP:LISTEN` | `127.0.0.1` only |
| 4 | AC3 | `docker port palindrome-postgres` | `127.0.0.1:55432` only |
| 5 | AC4 | chrome-devtools: load 3000, list renders, console clean | works |
| 6 | AC4 | `npm run test:e2e` | green |

## Results

| Step | Observed | Evidence |
|------|----------|----------|

## Verdict

Pending.

## Re-verification history

| Date | SHA | Reason | Result |
|------|-----|--------|--------|
