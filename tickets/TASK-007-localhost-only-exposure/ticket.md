# TASK-007: Local stack is reachable from any website and the LAN

| Field | Value |
|-------|-------|
| Type | Task (Security hardening) |
| Status | Done |
| Severity | Medium |
| Sub-tasks | [TASK-007-DEV](dev.md) · [TASK-007-QA](qa.md) |
| Related | Audit findings #11, #12. Coordinates with TASK-005 (E2E origin). |

## Report (Support)

**Summary:** The API accepts cross-origin requests from any website and listens on every network interface; Postgres is published on every interface with the password `palindrome`. A page the developer visits, or any device on the same network, can read and write the data.

**Environment:** commit `bcced13`.

**Steps to reproduce:**
1. `curl -i -X OPTIONS localhost:3001/palindromes -H 'Origin: https://evil.example' -H 'Access-Control-Request-Method: POST'` → `204` with `access-control-allow-origin: https://evil.example`.
2. `lsof -nP -iTCP:3001 -sTCP:LISTEN` → `node *:3001` (the frontend, by contrast, binds `127.0.0.1:3000`).
3. `docker port palindrome-postgres` → `0.0.0.0:55432` and `[::]:55432`.

**Root code:** `server.ts:18` `origin: true`; `index.ts:12` `host: "0.0.0.0"`; `docker-compose.yml:11` `"55432:5432"`.

**Expected:** by default, nothing outside this machine can reach the stack, and only the app's own frontend can make cross-origin calls.

## Acceptance criteria (Product)

- **AC1:** CORS allows only origins listed in `CORS_ORIGIN` (comma-separated), defaulting to `http://localhost:3000`. A preflight from any other origin gets no `access-control-allow-origin`.
- **AC2:** The API binds to `HOST`, defaulting to `127.0.0.1`.
- **AC3:** Compose publishes Postgres on `127.0.0.1:55432` only.
- **AC4:** The app works end to end in the browser on 3000; E2E (TASK-005) passes with its origin `http://localhost:3100` configured.
- **AC5:** `.env.example` and README document `HOST` and `CORS_ORIGIN`.

- **AC1/AC2 (amended 2026-12-11, foundation review):** the bind variable is `API_HOST` (default `localhost`, which binds `127.0.0.1` and `::1`; blank fails at startup), the default origins are `http://localhost:3000` and `http://127.0.0.1:3000` (both are how the dev URL can be opened), origins must be exact, and `ALLOWED_HOSTS` rejects requests addressed to non-loopback host names (DNS rebinding).

**Out of scope:** authentication; production deployment config.

**Decisions:** none pending.

## Definition of done

- [x] All acceptance criteria verified on the real local stack, in browser, at a recorded SHA
- [x] Verification ladder green; comment audit clean
- [x] Blind reviews and red team adjudicated ([REVIEW-foundation](../REVIEW-foundation.md))
- [x] README updated
- [x] Ticket index updated

## Audit (Architect)

**Root cause:** permissive defaults chosen for convenience.

**Blast radius:** `server.ts` (createApp needs allowed origins passed in, which also makes it testable), `index.ts`, `docker-compose.yml`, `.env.example`, Playwright config, CI.

**Data implications:** none. Changing the published port binding recreates the container but keeps the volume.

**Related defects found:** none.

## Test plan (QA, written before code)

| ID | Layer | Case | Expected |
|----|-------|------|----------|
| T1 | Integration | `inject` OPTIONS with `Origin: https://evil.example` | no `access-control-allow-origin` |
| T2 | Integration | `inject` OPTIONS with `Origin: http://localhost:3000` | allowed |
| T3 | Shell | `lsof` on 3001 | `127.0.0.1:3001` only |
| T4 | Shell | `docker port palindrome-postgres` | `127.0.0.1:55432` only |
| T5 | E2E | Full suite | green |
| T6 | E2E (agent) | Load the app on 3000, list renders | works; console clean |

**Edge cases considered:** `localhost` vs `127.0.0.1` origins are different strings (document; allow both by default if needed); IPv6 loopback.

**Existing tests that mislead or hide this bug:** none.

## Log

- 2026-12-11 — Drafted.
- 2026-12-11 — Ratified by Benji: full scope, judgment on ROI, E2E everything.
- 2026-12-11 — Foundation milestone review adjudicated; fixes verified at `86663b9`. Done.
- 2026-12-11 — Final regression sweep passed at `07c3c28`.
