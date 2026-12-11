# BUG-005-QA: Verify the API boundary

| Field | Value |
|-------|-------|
| Parent | [BUG-005](ticket.md) |
| Depends on | [BUG-005-DEV](dev.md) Done |
| Status | Pass |
| Verified at SHA | `07c3c28` |

## Results: the ticket's Report table, replayed against the live dev API

| Request | Before | After |
|---------|--------|-------|
| 6,000-char incompressible palindrome | 500 (btree row size) | 400 "Word must be at most 500 characters." |
| `{"word":"x\u0000x"}` | 500 | 400 "Word must not contain control characters." |
| `{"word":"\ud83dk7k\ud83d"}` | 201, stored as `�k7k�` | 400 "Word must be valid Unicode text." |
| `{"word":12321}` | 400 "Word must not be empty." | 400 "Word must be a string." |
| body `nope` | 400, Fastify's shape | 400 "Request body must be valid JSON." |
| `text/plain` body | 400 | 415 "Content-Type must be application/json." |
| 20 KB body | (no limit below 1 MB) | 413 "Request body is too large." |
| `?page=99999999999999999999` | 500 | 400 "page must be an integer from 1 to 1000000." |
| `?page=2abc` / `?page=1.9` / `?page=0` | 200, rewritten | 400, same message |
| `?pageSize=1e2` / `?pageSize=51` | 200, rewritten | 400 "pageSize must be an integer from 1 to 50." |
| `?page=01` | 200 | 200 (leading zeros are digits) |
| `GET /nope` | Fastify's shape | 404 "Not found." |

Backend log during the replay: zero errors or unhandled exceptions.

| Step | Observed | Evidence |
|------|----------|----------|
| Browser | pasted a 501-character palindrome, Save → alert "Word must be at most 500 characters."; console: only the expected 400 | [`evidence/ui-501-chars-refused.png`](evidence/ui-501-chars-refused.png) |
| Contract | `openapi.yaml` documents the limits, GET 400, POST 413/415 | file |

## Verdict

**Pass** at `3032a33`.

## Re-verification history

| Date | SHA | Reason | Result |
|------|-----|--------|--------|
| 2026-12-11 | `3032a33` | Initial | Pass |
| 2026-12-11 | `07c3c28` | Final regression sweep (Phase 7) | Pass: `npm run verify:all` (205 backend, 123 frontend, 32 rule, 32 E2E); [CI](https://github.com/jaeming/bdx-takehome/actions/runs/48888431217) green; live UI/API checks of the review fixes |
