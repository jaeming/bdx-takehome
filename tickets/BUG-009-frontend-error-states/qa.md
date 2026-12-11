# BUG-009-QA: Verify error states

| Field | Value |
|-------|-------|
| Parent | [BUG-009](ticket.md) |
| Depends on | [BUG-009-DEV](dev.md) Done |
| Status | Blocked |
| Verified at SHA | — |

## Script

| Step | AC | Action | Expected |
|------|----|--------|----------|
| 1 | AC1 | Stop the backend; chrome-devtools: load the app | load-error state with Retry; no empty-state text; screenshot |
| 2 | AC1 | Start the backend; click Retry | list renders |
| 3 | AC2 | Save a duplicate; change page | save error persists |
| 4 | AC3 | `evaluate_script` wrapping `fetch` to return an HTML 502 | `Request failed (502).` |
| 5 | — | Console | only the expected failed requests |

## Results

| Step | Observed | Evidence |
|------|----------|----------|

## Verdict

Pending.

## Re-verification history

| Date | SHA | Reason | Result |
|------|-----|--------|--------|
