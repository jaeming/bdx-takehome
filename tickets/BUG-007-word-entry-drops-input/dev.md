# BUG-007-DEV: Rebuild word entry on a native input

| Field | Value |
|-------|-------|
| Parent | [BUG-007](ticket.md) |
| Status | Not started |
| Base commit | — |
| Fix commit(s) | — |

## Plan

1. Screenshot and accessibility snapshot of the current control for the before/after comparison.
2. Write T1–T7; confirm red for the reasons in the Report table.
3. Replace the `div` with a labeled `<input>` (visually hidden, focusable, full-area click target); render boxes from `Intl.Segmenter(undefined, { granularity: "grapheme" })`; `input` event drives state; Escape clears; remove `handleKeydown`'s character logic.
4. Live region for the verdict and save messages.
5. Green, ladder, comment audit, commit `fix(frontend): native input for word entry (BUG-007)`.

## Red run (tests before fix)

```
```

## Changes

| File | Change |
|------|--------|

## Verification ladder

| Rung | Command | Result |
|------|---------|--------|
| Typecheck / build | `npm run build` | |
| Lint | `npm run lint` | |
| Unit + integration | `npm run test` | |
| E2E | `npm run test:e2e` | |
| Comment audit | | |

## Review adjudication

| Source | Finding | Verdict | Action |
|--------|---------|---------|--------|

## Log

- 2026-12-11 — Drafted.
