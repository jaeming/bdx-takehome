# BUG-006: The API process crashes when Postgres restarts, and stays down

| Field | Value |
|-------|-------|
| Type | Bug |
| Status | Done |
| Severity | Medium |
| Sub-tasks | [BUG-006-DEV](dev.md) · [BUG-006-QA](qa.md) |
| Related | Audit finding #17, reported as "low, suspected"; confirmed and upgraded by lead. |

## Report (Support)

**Summary:** If Postgres restarts while the pool holds an idle connection, the backend process dies with an unhandled `'error'` event. Under `tsx watch` it stays down until a source file changes.

**Environment:** commit `bcced13`, `npm run dev`, Colima.

**Steps to reproduce:**
1. `curl localhost:3001/palindromes` (leaves an idle pooled connection for up to 10 s).
2. Within 10 s: `docker restart -t 0 palindrome-postgres`.
3. `curl localhost:3001/health`.

**Expected:** the API survives a database restart: requests during the outage fail with an error response, and requests after it succeed.

**Actual:** `curl` gets no response (`HTTP 000`). Backend log:

```
node:events:497
      throw er; // Unhandled 'error' event
error: terminating connection due to administrator command
    at parseErrorMessage (node_modules/pg-protocol/src/parser.ts:394:9)
```

A restart with no idle connection (more than 10 s after the last request) does not crash, which is why the auditor could not confirm it without timing it.

## Acceptance criteria (Product)

- **AC1:** Given an idle pooled connection, when Postgres restarts, then the process stays up and logs the pool error.
- **AC2:** Given the database is down, when a request arrives, then the API answers 503 `{ "error": "Database unavailable." }` rather than hanging or crashing.
- **AC3:** Given the database comes back, then the next request succeeds with no restart of the API.
- **AC4:** `GET /health` reports database reachability so tooling can tell "API up, DB down" apart.

**Out of scope:** retry/backoff on startup (TASK-001 makes startup wait for a healthy DB).

**Decisions:**
- `[PROPOSED]` `/health` checks the database (`SELECT 1` with a short timeout) and returns 503 when it fails. *Recommendation:* yes; a health check that ignores the only dependency reports healthy while every real request fails. → *Ratified:* 2026-12-11, recommendation adopted (Benji: "use best judgment on estimated ROI")

## Definition of done

- [x] All acceptance criteria verified on the real local stack at a recorded SHA
- [x] New tests failed before the fix for the stated reason, and pass after
- [x] Verification ladder green; comment audit clean
- [x] Blind reviews and red team adjudicated ([REVIEW-bugfixes](../REVIEW-bugfixes.md))
- [x] `openapi.yaml` documents `/health` and 503
- [x] Ticket index updated

## Audit (Architect)

**Root cause:** `apps/backend/src/db.ts:17` creates the `Pool` with no `error` listener. pg emits `error` on the pool when an idle client's connection dies; with no listener, Node's EventEmitter throws.

**Blast radius:** whole process. Also: connection-refused errors during an outage currently surface as 500 "Unexpected server error."

**Data implications:** none.

**Related defects found:** `/health` returns `{ok:true}` without touching the database (AC4).

## Test plan (QA, written before code)

| ID | Layer | Case | Expected |
|----|-------|------|----------|
| T1 | Integration | Real pool against `palindrome_test`: open an idle client, terminate it with `pg_terminate_backend` | process survives; error logged |
| T2 | Integration | Repository that throws a connection error | 503 `{ error }` |
| T3 | Integration | `/health` with DB up / repository failing | 200 / 503 |
| T4 | Manual (QA) | The Report's steps against the dev stack | API stays up; recovers after restart |

**Edge cases considered:** in-flight query when the connection drops (rejects, mapped to 503); pool exhaustion while DB is down (`connectionTimeoutMillis` so requests fail fast instead of hanging).

**Existing tests that mislead or hide this bug:** none touch the database.

## Log

- 2026-12-11 — Drafted. Lead reproduced the crash after first failing to (timing), which explained the auditor's uncertainty.
- 2026-12-11 — Ratified by Benji: full scope, judgment on ROI, E2E everything.
- 2026-12-11 — Bug-fix milestone review: reopened and fixed in `13402f7` (query and statement timeouts, real-pool outage tests, precise classification); see [REVIEW-bugfixes](../REVIEW-bugfixes.md).
- 2026-12-11 — Final regression sweep passed at `07c3c28`. Done.
