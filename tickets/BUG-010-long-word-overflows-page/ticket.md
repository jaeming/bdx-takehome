# BUG-010: A long unbroken saved word stretches the page horizontally

| Field | Value |
|-------|-------|
| Type | Bug |
| Status | Done |
| Severity | Low |
| Sub-tasks | [BUG-010-DEV](dev.md) · [BUG-010-QA](qa.md) |
| Related | Found by lead during TASK-002 QA. BUG-005 caps length at 500 characters, which bounds but does not fix this. |

## Report (Support)

**Summary:** A saved palindrome with no spaces is rendered on one line, and the list item grows to fit it, widening the whole page.

**Environment:** `57ca441` plus TASK-002 working tree, Chrome via chrome-devtools MCP, 1686 px viewport.

**Steps to reproduce:** save a 3,000-character palindrome with no spaces (`abab…baba`; the API accepts it today), load the list.

**Expected:** the list stays within its card; long words wrap.

**Actual:** `document.documentElement.scrollWidth` 31,128 px against a 1,686 px viewport; the first `li` is 30,745 px wide inside a 910 px `ul`. The page scrolls horizontally and the card layout breaks. At BUG-005's 500-character cap, an unbroken word is still roughly 5,000 px.

**Evidence:** [`evidence/page-31128px-wide.png`](evidence/page-31128px-wide.png).

## Acceptance criteria (Product)

- **AC1:** Given a saved word of 500 unbroken characters, then the page has no horizontal scroll at 1686 px and at 375 px widths, and the word wraps inside its list item.
- **AC2:** The date stays visible and aligned in each list item.
- **AC3:** The "Saved …" success message and error messages wrap the same way.

**Out of scope:** truncation with expand (wrapping is enough).

**Decisions:** none. Ratified under the standing ROI ruling of 2026-12-11.

## Definition of done

- [x] All acceptance criteria verified on the real local stack, in browser, at a recorded SHA
- [x] E2E spec failed before the fix for the stated reason, and passes after
- [x] Verification ladder green; comment audit clean
- [x] Blind reviews and red team adjudicated ([REVIEW-bugfixes](../REVIEW-bugfixes.md))
- [x] Ticket index updated

## Audit (Architect)

**Root cause:** `palindrome-app.ts` styles: `li span` has no `overflow-wrap`/`min-width: 0`; `li` is a flex row whose child refuses to shrink below its unbreakable content width. `.message` has the same shape.

**Blast radius:** list items, success and error messages.

**Data implications:** none.

**Related defects found:** none.

## Test plan (QA, written before code)

| ID | Layer | Case | Expected |
|----|-------|------|----------|
| T1 | E2E | Seed a 500-char unbroken palindrome; load; measure `scrollWidth` vs viewport at 1280 and 375 widths | no horizontal overflow |
| T2 | E2E | Same, save it through the UI | success message does not overflow |

**Edge cases considered:** a long word with no break opportunities in any script (`overflow-wrap: anywhere` breaks between any characters).

**Existing tests that mislead or hide this bug:** none.

## Log

- 2026-12-11 — Found and filed during TASK-002 QA (the 3,000-char row came from BUG-005 intake probing).
- 2026-12-11 — Bug-fix milestone review: reopened and fixed in `1b3b4d6` (unbreakable graphemes contained; wrap tests assert real wrapping); see [REVIEW-bugfixes](../REVIEW-bugfixes.md).
- 2026-12-11 — Final regression sweep passed at `07c3c28`. Done.
