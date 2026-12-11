# BUG-003-DEV: One normalization rule for validation and duplicates

| Field | Value |
|-------|-------|
| Parent | [BUG-003](ticket.md) |
| Status | Done |
| Base commit | `79f0a33` |
| Fix commit(s) | `913bb09` |

## Plan

1. `spec/palindrome-cases.json`: 27 cases (input, normalized, expected) covering empty, whitespace, punctuation-only, emoji-only, case, inner punctuation, digits, near misses, NFC and NFD accents, accented Spanish and French phrases, emoji with skin tones, a compatibility ligature, full-width letters, and Cyrillic.
2. Red tests: shared cases (unit), API normalization and duplicates (integration), migration (integration), E2E duplicate by rule.
3. `normalizePalindrome` = lowercase, NFKD, strip `\p{M}`, keep `\p{L}\p{N}`; `isPalindrome` = non-empty and equals its reverse; used for validation, storage, and seeds.
4. `schema_migrations` plus migration 1 in one transaction under an advisory lock.

## Test cases were themselves checked

Before any code ran against them, the 27 cases were checked with an independent implementation (Python `unicodedata`). It found two errors in the expected values: `j👍🏽j🏽👍j` normalizes to `jjj` (three j's, not two), and the intended "Cyrillic near miss" `номерремон` is in fact a palindrome (replaced with `Номер ремонт`). Both corrected; the independent check then agreed on all 27.

## Red run (tests before fix)

```
68 failed | 51 passed (119)
TypeError: normalizePalindrome is not a function          (shared cases)
expected 400 to be 201   "Race car!", "A man, a plan, a canal: Panama", "Was it a car or a cat I saw?", "Dábale arroz…"
expected 201 to be 400   "!!!", "?!?", "😀"
expected 201 to be 409   "a b a"/"aba", "Race car!"/"racecar", NFC/NFD "éyé", "level"/"Le-Vel"
migration tests: relation "schema_migrations" does not exist

✘ e2e/normalization.spec.ts (against the pre-fix backend): 'Saved "Was it a car or a cat I saw?".' never visible (400)
```

## Changes

| File | Change |
|------|--------|
| `spec/palindrome-cases.json` | new: shared cases |
| `apps/backend/src/palindromes.ts` | `normalizePalindrome`, `isPalindrome`; specific 400 "Word must contain at least one letter or digit." for input with nothing left |
| `apps/backend/src/db.ts` | `schema_migrations`; migration runner under an advisory transaction lock; migration 1; seeds use the rule |
| `apps/backend/test/palindrome-rule.test.ts` | new: 54 tests from the shared cases |
| `apps/backend/test/migrations.test.ts` | new: re-key, keep oldest, drop empties, run once, recorded |
| `apps/backend/test/palindromes-api.test.ts` | phrases accepted, junk rejected, duplicates by rule |
| `e2e/normalization.spec.ts` | new: phrase then bare letters in the browser → 409, one row |
| `README.md` | "The palindrome rule" section |

**Migration design:** rows are read oldest first; a row is removed if it is not a palindrome under the new rule or its key was already taken. Keys are rewritten in two passes (first to each row's id, then to the final key) so the unique constraint never sees a transient collision.

## Verification ladder

| Rung | Command | Result |
|------|---------|--------|
| Verify | `npm run verify` | green: 119 backend, 10 frontend, 32 rule tests |
| E2E | `npm run test:e2e` | 9/9 |
| Dev database migration | backup, then backend reload | as predicted before running: 15 re-keyed, 5 removed (see QA) |
| Live API | `curl` | `Race car!` 409, `racecar` 409, `a b a` 409, `!!!` 400 specific message, Panama phrase 201 |

## Review adjudication

Adjudicated in [REVIEW-bugfixes](../REVIEW-bugfixes.md); this ticket's accepted findings are the rows marked BUG-003. Fixed in `70add21` (rule order, Korean, fingerprint re-keying that deletes only empties and duplicates, init lock).

| Source | Finding | Verdict | Action |
|--------|---------|---------|--------|

## Log

- 2026-12-11 — Implemented.
