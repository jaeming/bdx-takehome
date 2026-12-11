# BUG-001: Saving from the UI always fails because the request sends `wrong` instead of `word`

| Field | Value |
|-------|-------|
| Type | Bug |
| Status | Done |
| Severity | Critical |
| Sub-tasks | [BUG-001-DEV](dev.md) · [BUG-001-QA](qa.md) |
| Related | Audit finding #1, #6 (frontend half). Unmasks BUG-004. |

## Report (Support)

**Summary:** No palindrome can ever be saved from the UI. Every click on Save shows "Request body must include a word."

**Environment:** commit `bcced13`, Chrome via chrome-devtools MCP, `npm run dev`.

**Steps to reproduce:**
1. Open `http://localhost:3000`.
2. Click "Save palindrome" (with or without typing; see BUG-002 for why it is enabled).

**Expected:** README: "`POST /palindromes` … Request body: `{ "word": "level" }`" and "Saving a palindrome should show it in the saved-palindromes list immediately."

**Actual:** the UI shows the alert "Request body must include a word."; the console logs `Failed to load resource: 400 (Bad Request)`.

**Evidence:** reproduced against the API with the exact body the frontend sends:

```
POST /palindromes {"wrong":"level"}  →  400 {"error":"Request body must include a word."}
POST /palindromes {"word":"level"}   →  201 {"id":"01a266b1-dca3-7ac1-…","word":"level",…}
```

## Acceptance criteria (Product)

- **AC1:** Given a valid palindrome typed in the UI, when Save is clicked, then the request body is exactly `{"word":"<typed text>"}` and the API responds 201.
- **AC2:** Given that response, then the UI shows `Saved "<word>".`
- **AC3:** A test exercises the real `api.ts` request construction (mocking only `fetch`), so a wrong field name fails a test.

**Out of scope:** list refresh after save (BUG-004); which inputs enable Save (BUG-002).

**Decisions:** none.

## Definition of done

- [x] All acceptance criteria verified on the real local stack, in browser, at a recorded SHA
- [x] New tests failed before the fix for the stated reason, and pass after
- [x] E2E spec covers save end to end
- [x] Verification ladder green; comment audit clean
- [x] Blind reviews and red team adjudicated ([REVIEW-bugfixes](../REVIEW-bugfixes.md))
- [x] Ticket index updated

## Audit (Architect)

**Root cause:** `apps/frontend/src/api.ts:31` `body: JSON.stringify({ wrong: word })`.

**Blast radius:** every save from the UI. Nothing else calls `createPalindrome`.

**Data implications:** none.

**Related defects found:** the request and response types are hand-copied from `openapi.yaml` with nothing tying them together. With one endpoint, a test pinned to the spec's example body is proportionate; generating types from `openapi.yaml` is not worth it here.

## Test plan (QA, written before code)

| ID | Layer | Case | Expected |
|----|-------|------|----------|
| T1 | Unit (`api.test.ts`, `fetch` mocked) | `createPalindrome("level")` | `fetch` called with `POST`, JSON content type, body `{"word":"level"}` |
| T2 | Unit | `createPalindrome` on a 409 response | rejects with the API's `error` message |
| T3 | E2E | Type `civic`, click Save | `POST` 201 observed; `Saved "civic".` shown |
| T4 | DB | After T3 | one `civic` row |

**Edge cases considered:** word containing quotes or backslashes is JSON-escaped by `JSON.stringify` (T1 variant with `"a"b"a"`).

**Existing tests that mislead or hide this bug:** `palindrome-app.test.ts:10` replaces the whole `api.js` module with mocks, and `:88` asserts only that the mock received `"level"`. The request body is never built in any test, so this bug was invisible. Component tests may keep mocking the module, but `api.ts` gets its own tests.

## Log

- 2026-12-11 — Drafted from intake; confirmed independently by blind audit.
- 2026-12-11 — Ratified by Benji: full scope, judgment on ROI, E2E everything.
- 2026-12-11 — Final regression sweep passed at `07c3c28`. Done.
