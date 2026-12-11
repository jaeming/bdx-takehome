# TASK-007-DEV: Restrict CORS and bind addresses

| Field | Value |
|-------|-------|
| Parent | [TASK-007](ticket.md) |
| Status | Done |
| Base commit | `7dd2fbf` |
| Fix commit(s) | `2a418e5` |

## Plan

1. `src/config.ts`: `loadConfig(env)` parses and validates `DATABASE_URL`, `PORT`, `HOST`, `CORS_ORIGIN` (pure, unit-tested).
2. `createApp(repository, { allowedOrigins })`; CORS takes the exact list.
3. `HOST` defaults to `localhost`, which Fastify binds on every loopback address (IPv4 and IPv6) and nothing else.
4. Compose publishes Postgres on `127.0.0.1:55432`.
5. `.env.example`, README Configuration.

## Red run (tests before fix)

```
FAIL test/cors.test.ts > CORS > gives no CORS grant to any other origin
  AssertionError: expected 'https://evil.example' to be undefined
FAIL test/cors.test.ts > CORS > gives no CORS grant on simple requests from other origins
  AssertionError: expected 'https://evil.example' to be undefined
FAIL test/config.test.ts  Error: Cannot find module '../src/config.js'
```

## Changes

| File | Change |
|------|--------|
| `apps/backend/src/config.ts` | new: validated config with local-only defaults; invalid `PORT` or empty `CORS_ORIGIN` fail at startup |
| `apps/backend/src/server.ts` | `AppOptions.allowedOrigins` replaces `origin: true` |
| `apps/backend/src/index.ts` | uses `loadConfig`; listens on `config.host` |
| `docker-compose.yml` | `127.0.0.1:55432:5432` |
| `.env.example` | `HOST`, `CORS_ORIGIN` |
| `apps/backend/test/config.test.ts`, `cors.test.ts` | new (10 tests) |
| `apps/backend/test/palindromes-api.test.ts` | passes `allowedOrigins` |
| `README.md` | Configuration section |

**Default origins** include both `http://localhost:3000` and `http://127.0.0.1:3000`: they are different origins to a browser, and Vite's URL can be opened either way.

## Verification ladder

| Rung | Command | Result |
|------|---------|--------|
| Unit + integration | `npm run test` | 26 backend (10 new) + 5 frontend + 17 rule tests |
| Typecheck / lint / format | | green |
| E2E | `npm run test:e2e` | 1 passed with `CORS_ORIGIN=http://localhost:3100` (after the TASK-005 cache fix) |
| API from outside | `curl` preflights | evil origin: no `access-control-allow-origin`; both local origins granted |
| Bindings | `lsof`, LAN-IP `curl`, `nc` | API on `127.0.0.1:3001` and `[::1]:3001` only; LAN IP refused for API and Postgres |
| Container | `docker port` | `127.0.0.1:55432` only; data intact (18 rows) after recreate |

## Review adjudication

Adjudicated in [REVIEW-foundation](../REVIEW-foundation.md); this ticket's accepted findings are the rows marked TASK-007.

| Source | Finding | Verdict | Action |
|--------|---------|---------|--------|

## Log

- 2026-12-11 — Implemented. Running E2E for AC4 exposed a TASK-005 regression from TASK-002 (Vite command lock); fixed under TASK-005.
