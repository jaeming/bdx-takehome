# BUG-008-DEV: Add the ordering tiebreaker

| Field | Value |
|-------|-------|
| Parent | [BUG-008](ticket.md) |
| Status | Not started |
| Base commit | — |
| Fix commit(s) | — |

## Plan

1. Write T1; run several times; record results honestly.
2. `ORDER BY created_at DESC, id DESC`.
3. Green, ladder, comment audit, commit `fix(backend): deterministic list order (BUG-008)`.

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
