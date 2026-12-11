# TASK-006-QA: Verify CI

| Field | Value |
|-------|-------|
| Parent | [TASK-006](ticket.md) |
| Depends on | [TASK-006-DEV](dev.md) Done |
| Status | Blocked |
| Verified at SHA | — |

## Script

| Step | AC | Action | Expected |
|------|----|--------|----------|
| 1 | AC1 | `gh run view` for the latest `main` run | every step present and green |
| 2 | AC4 | Inspect the red runs from Dev | each failed at the expected step |
| 3 | AC3 | Download the artifact from the E2E red run | report and trace present |
| 4 | AC5 | View README on GitHub | badge shows current status |

## Results

| Step | Observed | Evidence |
|------|----------|----------|

## Verdict

Pending.

## Re-verification history

| Date | SHA | Reason | Result |
|------|-----|--------|--------|
