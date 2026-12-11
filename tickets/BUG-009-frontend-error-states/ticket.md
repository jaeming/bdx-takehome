# BUG-009: When loading fails, the UI says "No palindromes saved yet." and non-JSON errors show parser noise

| Field | Value |
|-------|-------|
| Type | Bug |
| Status | Done |
| Severity | Low |
| Sub-tasks | [BUG-009-DEV](dev.md) · [BUG-009-QA](qa.md) |
| Related | Audit findings #19, #20. Surfaces BUG-006's 503 correctly. |

## Report (Support)

**Summary:** Two error paths tell the user something false.

**Environment:** commit `bcced13`.

**Steps to reproduce:**
1. Stop the API (or the database once BUG-006 returns 503) and load the app. The list area shows "No palindromes saved yet." with "0 saved total" next to an error alert, which claims the data is empty when it is unknown. There is no way to retry without reloading.
2. Changing pages clears any save error (`loadPalindromes` resets `this.error`, `palindrome-app.ts:63`), so a 409 message disappears when the user pages.
3. A non-JSON error response (e.g. a proxy's HTML 502) makes `api.ts:37` `response.json()` throw, and the user sees `Unexpected token '<'…` instead of the failure.

**Expected:** Rugged: errors are visible and truthful; the UI never presents unknown data as empty.

## Acceptance criteria (Product)

- **AC1:** Given the list fails to load, then the list area shows "Couldn't load saved palindromes." with a Retry button, not the empty state, and the total and page count are not shown as zero.
- **AC2:** List load errors and save errors are tracked separately; paging does not clear a save error, and a save does not clear a load error until a load succeeds.
- **AC3:** Given a non-JSON error response, the thrown message is `Request failed (<status>).`
- **AC4:** Given the network is unreachable, the message is "Couldn't reach the server."

**Out of scope:** automatic retry.

**Decisions:** none.

## Definition of done

- [x] All acceptance criteria verified on the real local stack, in browser, at a recorded SHA
- [x] New tests failed before the fix for the stated reason, and pass after
- [x] Verification ladder green; comment audit clean
- [x] Blind reviews and red team adjudicated ([REVIEW-bugfixes](../REVIEW-bugfixes.md))
- [x] Ticket index updated

## Audit (Architect)

**Root cause:** `palindrome-app.ts` has a single `error` field for two unrelated operations and renders the empty state whenever `loading` is false and the list is empty (`:251`); `api.ts:37` parses the body before checking status or content type.

**Blast radius:** list rendering, error rendering, `api.ts` request helper.

**Data implications:** none.

**Related defects found:** none.

## Test plan (QA, written before code)

| ID | Layer | Case | Expected |
|----|-------|------|----------|
| T1 | Component | `listPalindromes` rejects | load-error state with Retry; no "No palindromes saved yet." |
| T2 | Component | Save 409, then change page | save error still shown |
| T3 | Unit (`api.ts`) | 502 with `text/html` body | rejects with `Request failed (502).` |
| T4 | Unit (`api.ts`) | `fetch` rejects with `TypeError` | "Couldn't reach the server." |
| T5 | E2E | Route the list request to fail, then succeed on Retry | error state, then list |

**Edge cases considered:** a 204 or empty body on success (not in the contract; treat as an error).

**Existing tests that mislead or hide this bug:** "dismisses API errors" covers only the save path.

## Log

- 2026-12-11 — Drafted from blind audit; traced in code by lead.
- 2026-12-11 — Ratified by Benji: full scope, judgment on ROI, E2E everything.
- 2026-12-11 — Bug-fix milestone review: reopened and fixed in `89524f8` (request timeout, no zero totals before the first load, mutation tests); see [REVIEW-bugfixes](../REVIEW-bugfixes.md).
- 2026-12-11 — Final regression sweep passed at `07c3c28`. Done.
