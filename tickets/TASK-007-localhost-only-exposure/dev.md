# TASK-007-DEV: Restrict CORS and bind addresses

| Field | Value |
|-------|-------|
| Parent | [TASK-007](ticket.md) |
| Status | Not started |
| Base commit | — |
| Fix commit(s) | — |

## Plan

1. `createApp(repository, { allowedOrigins })`; `index.ts` parses `CORS_ORIGIN` and `HOST` with defaults.
2. Compose: `"127.0.0.1:55432:5432"`.
3. Playwright and CI pass `CORS_ORIGIN=http://localhost:3100`.
4. `.env.example`, README.

## Red run (tests before fix)

T1 run before the change, showing the hostile origin allowed.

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
| API | `curl` preflight, hostile and allowed | |
| Comment audit | | |

## Review adjudication

| Source | Finding | Verdict | Action |
|--------|---------|---------|--------|

## Log

- 2026-12-11 — Drafted.
