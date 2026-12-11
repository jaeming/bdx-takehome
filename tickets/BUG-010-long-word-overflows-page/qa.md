# BUG-010-QA: Verify long words wrap

| Field | Value |
|-------|-------|
| Parent | [BUG-010](ticket.md) |
| Depends on | [BUG-010-DEV](dev.md) Done |
| Status | Pass |
| Verified at SHA | `d0a3c3e` |

## Results

| Step | AC | Observed | Evidence |
|------|----|----------|----------|
| 1 | AC1 | Dev data still holds the 3,000-character `abab…` row from intake (six times today's limit). On its page ("Page 2 of 4") at 1686 px: `scrollWidth − clientWidth` = 0; the word wraps inside its card | [`evidence/after-3000-char-word-wraps.png`](evidence/after-3000-char-word-wraps.png) (before: [`evidence/page-31128px-wide.png`](evidence/page-31128px-wide.png)) |
| 2 | AC1 | 375 px: overflow 0 for the list and the success message | E2E in real Chromium (`e2e/long-words.spec.ts`); not repeated by hand |
| 3 | AC2 | Date visible and aligned beside the wrapped word | screenshot; E2E asserts `time` visible |
| 4 | AC3 | Success message wraps (E2E at 375 px) | E2E |

## Verdict

**Pass** at `d0a3c3e`.

## Re-verification history

| Date | SHA | Reason | Result |
|------|-----|--------|--------|
| 2026-12-11 | `d0a3c3e` | Initial | Pass |
