# BUG-008: List order has no tiebreaker, so pages can repeat or skip rows

| Field | Value |
|-------|-------|
| Type | Bug |
| Status | Done |
| Severity | Low |
| Sub-tasks | [BUG-008-DEV](dev.md) · [BUG-008-QA](qa.md) |
| Related | Audit finding #16. |

## Report (Support)

**Summary:** `GET /palindromes` orders by `created_at DESC` only. Rows with equal `created_at` have no defined order, and with `LIMIT/OFFSET` paging, Postgres may return a tied row on two pages and skip another.

**Environment:** commit `bcced13`.

**Steps to reproduce:** insert rows with an identical `created_at` (as happens for rows inserted in one transaction, since `now()` is the transaction start time), then page through with `pageSize=1`. The order of tied rows is unspecified and can change between queries.

**Expected:** README: "The saved-palindromes list should be paginated." Pagination must show every row exactly once.

**Evidence:** the seeds `Kayak` and `Racecar` already share the same UUIDv7 millisecond (`01a266b1-8266-…`), with `created_at` 1.1 ms apart: one insert closer and they would tie.

## Acceptance criteria (Product)

- **AC1:** The list order is total: `ORDER BY created_at DESC, id DESC`. UUIDv7 ids are time-ordered, so the tiebreaker agrees with insertion order.
- **AC2:** Paging through any data set with any `pageSize` returns every row exactly once.

**Out of scope:** keyset pagination (offset is adequate at this scale); a `created_at` index (not needed at this size; noted for scale).

**Decisions:** none.

## Definition of done

- [x] All acceptance criteria verified at a recorded SHA
- [x] New test failed before the fix for the stated reason, and passes after
- [x] Verification ladder green; comment audit clean
- [x] Blind reviews and red team adjudicated ([REVIEW-bugfixes](../REVIEW-bugfixes.md))
- [x] Ticket index updated

## Audit (Architect)

**Root cause:** `apps/backend/src/db.ts:59` `ORDER BY created_at DESC`.

**Blast radius:** list endpoint only.

**Data implications:** none.

**Related defects found:** none.

## Test plan (QA, written before code)

| ID | Layer | Case | Expected |
|----|-------|------|----------|
| T1 | Integration | Insert 20 rows in one transaction (equal `created_at`); page with `pageSize=1`, 3, 7 | each id exactly once, order identical to `id DESC` |

**Edge cases considered:** a red test for nondeterminism may pass by luck. The test asserts the exact expected order (`id DESC` among ties), which the current query does not guarantee; if it passes before the fix by chance, the red run is documented as unreliable and the test stays as a guard.

**Existing tests that mislead or hide this bug:** the in-memory fake orders by array position with strictly increasing fabricated timestamps, so ties cannot occur.

## Log

- 2026-12-11 — Drafted from blind audit; not yet reproduced as an observed duplicate.
- 2026-12-11 — Ratified by Benji: full scope, judgment on ROI, E2E everything.
- 2026-12-11 — Bug-fix milestone review: reopened and fixed in `07c3c28` (created_at-decides test; offset-paging limitation documented); see [REVIEW-bugfixes](../REVIEW-bugfixes.md).
- 2026-12-11 — Final regression sweep passed at `07c3c28`. Done.
