# TASK-003-QA: Verify lint, format, and the no-comments rule

| Field | Value |
|-------|-------|
| Parent | [TASK-003](ticket.md) |
| Depends on | [TASK-003-DEV](dev.md) Done |
| Status | Blocked |
| Verified at SHA | — |

## Script

| Step | AC | Action | Expected |
|------|----|--------|----------|
| 1 | AC1 | `npm run lint && npm run format:check` | green |
| 2 | AC2 | Add a scratch file with each banned comment form; run lint | every form reported; delete the file |
| 3 | AC2 | Confirm `/// <reference types="vite/client" />` passes | allowed |
| 4 | AC3 | `grep -rn "Candidate task\|Intentional take-home" apps/` | no matches |
| 5 | AC4 | README Conventions section present and accurate | yes |
| 6 | — | chrome-devtools: load the page after reformat; console clean | unchanged |

## Results

| Step | Observed | Evidence |
|------|----------|----------|

## Verdict

Pending.

## Re-verification history

| Date | SHA | Reason | Result |
|------|-----|--------|--------|
