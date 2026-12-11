# TASK-005-QA: Verify the E2E harness

| Field | Value |
|-------|-------|
| Parent | [TASK-005](ticket.md) |
| Depends on | [TASK-005-DEV](dev.md) Done |
| Status | Blocked |
| Verified at SHA | — |

## Script

| Step | AC | Action | Expected |
|------|----|--------|----------|
| 1 | AC1 | With `npm run dev` running, `npm run test:e2e` | green; no port conflict |
| 2 | AC2 | Run again immediately | green |
| 3 | AC1 | Count rows in `palindrome` before and after | unchanged |
| 4 | AC4 | Break one assertion locally; run; open trace | red with trace; revert |
| 5 | AC5 | Follow README E2E section verbatim | works as written |
| 6 | AC3 | chrome-devtools: open `http://localhost:3100` while the suite's servers run under `test:e2e:ui` | same page the spec asserts |

## Results

| Step | Observed | Evidence |
|------|----------|----------|

## Verdict

Pending.

## Re-verification history

| Date | SHA | Reason | Result |
|------|-----|--------|--------|
