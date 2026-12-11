# BUG-001-DEV: Send the `word` field

| Field | Value |
|-------|-------|
| Parent | [BUG-001](ticket.md) |
| Status | Not started |
| Base commit | — |
| Fix commit(s) | — |

## Plan

1. Write `apps/frontend/src/api.test.ts` (T1, T2) with `fetch` stubbed via `vi.stubGlobal`; run, confirm T1 fails on the body.
2. Write `e2e/save.spec.ts` (T3); run, confirm it fails on the 400.
3. Change `{ wrong: word }` to `{ word }`.
4. Green, ladder, comment audit, commit `fix(frontend): send word field when saving (BUG-001)`.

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
| API | `curl` POST with the UI's body | |
| DB state | | |
| Comment audit | | |

## Review adjudication

| Source | Finding | Verdict | Action |
|--------|---------|---------|--------|

## Log

- 2026-12-11 — Drafted.
