# BUG-002-DEV: Implement the frontend palindrome check

| Field | Value |
|-------|-------|
| Parent | [BUG-002](ticket.md) |
| Status | Done |
| Base commit | `847f18b` |
| Fix commit(s) | `2873fbd` |

## Plan

1. Red tests: the shared cases against a new `palindrome.ts`; component tests for non-palindrome, phrase, empty, punctuation-only, whitespace-only, and Save not calling the API; E2E for the same in a real browser.
2. `apps/frontend/src/palindrome.ts`: the same rule as the backend (BUG-003), exported as pure functions.
3. Component: `isPalindrome` uses it; feedback distinguishes empty (neutral), no letters or digits ("Add at least one letter or digit."), palindrome, and not yet.

## Red run (tests before fix)

```
× says a non-palindrome is not one and keeps Save disabled
  AssertionError: expected 'Looks like a palindrome.' to be 'Not a palindrome yet.'
× keeps Save disabled before anything is typed       expected false to be true
× asks for a letter or digit when the input "!!!" / "   " has none …
× does not call the API when Save is clicked for a non-palindrome
FAIL src/palindrome.test.ts   Failed to resolve import "./palindrome.js"

✘ e2e › a non-palindrome is reported and cannot be saved
✓ e2e › a palindromic phrase is accepted and can be saved     (passes against the stub: the original blind spot)
✘ e2e › punctuation alone cannot be saved
✘ e2e › Save starts disabled
```

## Incident during Dev

After the fix, the frontend summary read "Tests 16 passed" while `palindrome.test.ts` had failed to load (0 tests): under happy-dom, `import.meta.url` is not a `file:` URL, so `readFileSync` threw at import. `npm run verify` failed and caught it; the summary line alone would not have. Fixed by importing the cases as a JSON module (`resolveJsonModule`), which Vite resolves in every environment. 70 frontend tests now run, 54 of them the shared cases. Lesson applied from here on: read "Test Files", not only "Tests".

## Changes

| File | Change |
|------|--------|
| `apps/frontend/src/palindrome.ts` | new: `normalizePalindrome`, `isPalindrome` |
| `apps/frontend/src/palindrome.test.ts` | new: 54 tests from the shared cases |
| `apps/frontend/src/palindrome-app.ts` | real check; feedback states and neutral empty style |
| `apps/frontend/src/palindrome-app.test.ts` | negative, empty, no-letters, and no-API-call tests |
| `apps/frontend/tsconfig.json` | `resolveJsonModule` |
| `e2e/palindrome-check.spec.ts` | new: four browser checks |
| `README.md` | candidate task 4 marked done |

## Verification ladder

| Rung | Command | Result |
|------|---------|--------|
| Verify | `npm run verify` | green: 119 backend, 70 frontend, 32 rule tests |
| E2E | `npm run test:e2e` | 13/13 |
| Browser | chrome-devtools | see QA |

## Review adjudication

Adjudicated in [REVIEW-bugfixes](../REVIEW-bugfixes.md); this ticket's accepted findings are the rows marked BUG-002. Fixed in `e510741` (UI applies the server's limits; invalid style asserted); rule order corrected in `70add21`.

| Source | Finding | Verdict | Action |
|--------|---------|---------|--------|

## Log

- 2026-12-11 — Implemented.
