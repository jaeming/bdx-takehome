# BUG-002: The frontend calls every input a palindrome and enables Save for anything

| Field | Value |
|-------|-------|
| Type | Bug |
| Status | Done |
| Severity | Critical |
| Sub-tasks | [BUG-002-DEV](dev.md) · [BUG-002-QA](qa.md) |
| Related | README candidate task 4–5. Shares the normalization rule with BUG-003. Audit finding #2. |

## Report (Support)

**Summary:** Typing "hello" shows "Looks like a palindrome." with Save enabled. With an empty input, Save is enabled too.

**Environment:** commit `bcced13`, Chrome via chrome-devtools MCP.

**Steps to reproduce:**
1. Open the app, type `hello`.
2. Clear the input (Escape) and observe the Save button.

**Expected:** README: "Palindrome checks should return `true` for palindromes and `false` otherwise, ignoring case, whitespace, and special characters." and "Only valid palindromes should be saved."

**Actual:** "Looks like a palindrome." for `hello`; Save enabled for `hello` and for empty input; clicking Save on an empty input sends a request.

**Evidence:** [`evidence/hello-looks-like-palindrome.png`](evidence/hello-looks-like-palindrome.png). Accessibility snapshot on load showed `button "Save palindrome"` with no `disabled` state while the input was empty.

## Acceptance criteria (Product)

- **AC1:** Given input that is a palindrome under the ratified rule (BUG-003), then the feedback reads "Looks like a palindrome." with the valid style and Save is enabled.
- **AC2:** Given input that is not, then "Not a palindrome yet." with the invalid style and Save disabled.
- **AC3:** Given empty input, or input with no letters or digits (`!!!`, `   `), then Save is disabled and the feedback does not use the valid style.
- **AC4:** The frontend and backend agree on every case in the shared normalization test vectors (see decision in BUG-003).

**Out of scope:** what characters the input control can capture (BUG-007).

**Decisions:** inherits the normalization rule from BUG-003.

## Definition of done

- [x] All acceptance criteria verified on the real local stack, in browser, at a recorded SHA
- [x] New tests failed before the fix for the stated reason, and pass after
- [x] E2E specs cover valid, invalid, and empty input
- [x] Verification ladder green; comment audit clean
- [x] Blind reviews and red team adjudicated ([REVIEW-bugfixes](../REVIEW-bugfixes.md))
- [x] README "Candidate task" section reflects completion
- [x] Ticket index updated

## Audit (Architect)

**Root cause:** `apps/frontend/src/palindrome-app.ts:39-43`, `isPalindrome` is a stub that returns `true`. Downstream: `:158` feedback class, `:164` Save `disabled`, and `savePalindrome`'s guard all trust it.

**Blast radius:** feedback text, feedback styling, Save enablement, save guard.

**Data implications:** none directly; the server is the authority (BUG-003).

**Related defects found:** the stub's explanatory comment at `:40-41` is removed by TASK-003.

## Test plan (QA, written before code)

| ID | Layer | Case | Expected |
|----|-------|------|----------|
| T1 | Unit | Every case in the shared vectors file | matches `expected` |
| T2 | Component | Type `hello` | "Not a palindrome yet."; Save disabled |
| T3 | Component | Type `Race car!` | "Looks like a palindrome."; Save enabled |
| T4 | Component | Empty; `!!!`; three spaces | Save disabled; not valid style |
| T5 | E2E | Same three flows in a real browser | same |

**Edge cases considered:** single character (`a` → palindrome); mixed case (`Racecar`); digits (`12321`); punctuation-only; whitespace-only; Unicode cases inherited from the shared vectors.

**Existing tests that mislead or hide this bug:** `palindrome-app.test.ts:58` asserts "Looks like a palindrome." for `Race car!`, and passes only because of the stub; there is no negative case anywhere. Kept as a positive case, joined by negative and empty cases.

## Log

- 2026-12-11 — Drafted from intake; confirmed by blind audit.
- 2026-12-11 — Ratified by Benji: full scope, judgment on ROI, E2E everything.
- 2026-12-11 — Bug-fix milestone review: reopened and fixed in `e510741` (UI applies the server's limits; invalid style asserted); rule order corrected in `70add21`; see [REVIEW-bugfixes](../REVIEW-bugfixes.md).
- 2026-12-11 — Final regression sweep passed at `07c3c28`. Done.
