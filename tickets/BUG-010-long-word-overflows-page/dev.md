# BUG-010-DEV: Wrap long words

| Field | Value |
|-------|-------|
| Parent | [BUG-010](ticket.md) |
| Status | Not started |
| Base commit | — |
| Fix commit(s) | — |

## Plan

1. E2E spec T1/T2; confirm red on overflow.
2. `li span`, `.message span`: `min-width: 0; overflow-wrap: anywhere;`; `time`: `flex: none`.
3. Green, ladder, comment audit, commit `fix(frontend): wrap long words (BUG-010)`.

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
