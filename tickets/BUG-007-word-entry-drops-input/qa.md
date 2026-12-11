# BUG-007-QA: Verify word entry

| Field | Value |
|-------|-------|
| Parent | [BUG-007](ticket.md) |
| Depends on | [BUG-007-DEV](dev.md) Done |
| Status | Blocked |
| Verified at SHA | — |

## Script

| Step | AC | Action | Expected |
|------|----|--------|----------|
| 1 | AC1 | chrome-devtools: type `a😀a` | three boxes; screenshot |
| 2 | AC1 | Paste `a😀a` via a dispatched paste event | three more boxes |
| 3 | AC2 | Backspace over `😀` | removed whole; no `\ud83d` box |
| 4 | AC1 | Type `é` and `ñ` via `type_text` | boxes appear |
| 5 | AC4 | Accessibility snapshot empty / typed | value empty / typed; live region text |
| 6 | AC5 | Screenshot vs the Dev "before" screenshot | same design |
| 7 | AC3 | `emulate` a mobile viewport; tap the control; type | focus lands on the input; typing works |
| 8 | AC6 | Escape; paste | clears; appends |

## Results

| Step | Observed | Evidence |
|------|----------|----------|

## Verdict

Pending.

## Re-verification history

| Date | SHA | Reason | Result |
|------|-----|--------|--------|
