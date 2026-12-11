# BUG-005-DEV: Enforce the contract at the API boundary

| Field | Value |
|-------|-------|
| Parent | [BUG-005](ticket.md) |
| Status | Not started |
| Base commit | — |
| Fix commit(s) | — |

## Plan

1. Write T1–T6 integration tests; confirm each fails for the reason in the Report table (500, wrong message, wrong shape, silent rewrite).
2. Route schemas for POST body and GET querystring mirroring `openapi.yaml`, with `coerceTypes` off for the body.
3. `setErrorHandler` mapping validation, content-type, body-size, and JSON-parse errors to `{ error }` with stable messages; unknown errors stay 500 and are logged.
4. Service checks: `isWellFormed()`, no `\p{Cc}`, normalized length.
5. `openapi.yaml`, README.
6. Green, ladder, comment audit, commit `fix(backend): enforce API contract at the boundary (BUG-005)`.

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
| API | Report table via `curl` | |
| Comment audit | | |

## Review adjudication

| Source | Finding | Verdict | Action |
|--------|---------|---------|--------|

## Log

- 2026-12-11 — Drafted.
