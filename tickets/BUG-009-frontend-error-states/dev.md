# BUG-009-DEV: Truthful error states

| Field | Value |
|-------|-------|
| Parent | [BUG-009](ticket.md) |
| Status | Not started |
| Base commit | — |
| Fix commit(s) | — |

## Plan

1. Write T1–T5; confirm red.
2. Split `error` into `loadError` and `saveError`; render a load-error state with Retry in the list card.
3. `api.ts`: check `response.ok` and content type before parsing; map network failures and non-JSON errors to the AC messages.
4. Green, ladder, comment audit, commit `fix(frontend): truthful error states (BUG-009)`.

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
