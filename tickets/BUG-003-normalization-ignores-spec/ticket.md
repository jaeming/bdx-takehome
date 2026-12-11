# BUG-003: Backend normalization ignores neither whitespace nor special characters, so valid phrases are rejected, junk is accepted, and duplicates slip through

| Field | Value |
|-------|-------|
| Type | Bug |
| Status | Done |
| Severity | High |
| Sub-tasks | [BUG-003-DEV](dev.md) · [BUG-003-QA](qa.md) |
| Related | Audit findings #3, #4, #8 (backend half). Defines the rule BUG-002 implements on the frontend. |

## Report (Support)

**Summary:** One function, `normalizeForStorage`, decides both validity and duplicate identity, and it only trims and lowercases. The result fails three README rules at once.

**Environment:** commit `bcced13`, `curl` against `npm run dev`, `psql` via `docker exec`.

**Steps to reproduce and actual results:**

| Request body | Actual | Expected by README |
|---|---|---|
| `{"word":"Race car!"}` | 400 "Word must be a palindrome." | 201 |
| `{"word":"A man, a plan, a canal: Panama"}` | 400 | 201 |
| `{"word":"never odd or even"}` | 400 | 201 |
| `{"word":"!!!"}` | **201 saved** | 400: nothing left after ignoring special characters |
| `{"word":"!a!"}` | 201 saved as `!a!` | 201, but its identity is `a` |
| `{"word":"a b a"}` then `{"word":"aba"}` | **201, 201**: two rows | second is 409 |
| NFC `éyé` vs NFD `éyé` (same visible text) | 201 vs 400 | same verdict |

**Expected:** README: "Palindrome checks should return `true` for palindromes and `false` otherwise, ignoring case, whitespace, and special characters." "Only valid palindromes should be saved." "Duplicate checks should use the same palindrome normalization rules as validation."

**Evidence (DB, `palindrome` dev database):**

```
 word  | normalized_word
-------+-----------------
 a b a | a b a
 aba   | aba
 !!!   | !!!
 !a!   | !a!
```

## Acceptance criteria (Product)

- **AC1:** One normalization function, implementing the ratified rule below, is the only input to both the palindrome check and the stored `normalized_word`.
- **AC2:** Input is a palindrome iff its normalized form is non-empty and reads the same reversed. Inputs with no letters or digits are rejected with 400.
- **AC3:** Any two inputs with the same normalized form are duplicates: the second gets 409 (`a b a` / `aba`, `Race car!` / `racecar`, NFC / NFD forms).
- **AC4:** Every case in a shared test-vector file passes against the backend; BUG-002 runs the same file against the frontend.
- **AC5:** Existing rows are migrated to the new rule (see decision), so legacy rows cannot defeat duplicate detection.
- **AC6:** The stored `word` remains what the user typed (trimmed); only `normalized_word` changes meaning.

**Out of scope:** length and control-character limits (BUG-005).

**Decisions:**
- `[PROPOSED]` **Normalization rule:** Unicode NFKD, remove combining marks (`\p{M}`), lowercase, keep only letters and digits (`\p{L}\p{N}`). This makes the rule **accent-insensitive**: `é` matches `e`. *Recommendation:* yes. Real palindromes in accented languages depend on it ("Dábale arroz a la zorra el abad", "Ésope reste ici et se repose"), and it removes the NFC/NFD inconsistency by construction. Trade-off: scripts where combining marks carry meaning (e.g. Devanagari vowel signs) are compared on base letters only. Emoji and symbols count as special characters and are ignored. → *Ratified:* 2026-12-11, recommendation adopted (Benji: "use best judgment on estimated ROI")
- `[PROPOSED]` **One rule, two runtimes:** the rule lives as a small function in each app, and both test suites run the same `spec/palindrome-cases.json` vectors. *Recommendation:* yes over a shared workspace package. The backend's production build is `tsc` to `dist` run by Node, so a shared TypeScript package needs its own build step and wiring for about ten lines of code; shared vectors give the same guarantee for the cases that matter at a fraction of the cost. → *Ratified:* 2026-12-11, recommendation adopted (Benji: "use best judgment on estimated ROI")
- `[PROPOSED]` **Legacy data:** a versioned migration (a minimal `schema_migrations` table) recomputes `normalized_word` for every row in one transaction. Where rows now collide, the oldest is kept and newer duplicates are deleted. Rows that normalize to empty (`!!!`, `?!?`) are deleted. Counts are logged. *Recommendation:* yes. Without it, any database created before the fix keeps `a b a` and `aba` as distinct identities forever. This deletes data, so it needs your ratification; it also cleans the junk rows intake created in the dev database. → *Ratified:* 2026-12-11, recommendation adopted (Benji: "use best judgment on estimated ROI")

## Definition of done

- [x] All acceptance criteria verified on the real local stack, in browser, at a recorded SHA
- [x] New tests failed before the fix for the stated reason, and pass after
- [x] Migration proven on the current dev database, backed up first (and on synthetic legacy rows in the test suite)
- [x] Verification ladder green; comment audit clean
- [x] Blind reviews and red team adjudicated ([REVIEW-bugfixes](../REVIEW-bugfixes.md))
- [x] README states the normalization rule
- [x] Ticket index updated

## Audit (Architect)

**Root cause:** `apps/backend/src/palindromes.ts:42-43` `normalizeForStorage` = `trim().toLowerCase()`; `:46-48` `isPalindromeForApi` checks that same string; `:71` stores it. The unique constraint at `db.ts:25` is correct; it is fed the wrong key.

**Blast radius:** validation, duplicate detection, seeds (`db.ts` seeds use the same function), every existing row.

**Data implications:** existing `normalized_word` values are wrong under the new rule; collisions are possible (proven: `a b a`/`aba`). Handled by the migration decision.

**Related defects found:** BUG-005 (inputs that crash the insert; wrong-type message).

## Test plan (QA, written before code)

| ID | Layer | Case | Expected |
|----|-------|------|----------|
| T1 | Unit | Every vector in `spec/palindrome-cases.json` | matches `expected` and `normalized` |
| T2 | Integration | `Race car!`, `A man, a plan, a canal: Panama`, `Was it a car or a cat I saw?` | 201 |
| T3 | Integration | `!!!`, `?!?`, `😀` | 400 |
| T4 | Integration | `a b a` then `aba`; `Race car!` then `racecar`; NFC then NFD `éyé` | 201 then 409 |
| T5 | Integration | `Dábale arroz a la zorra el abad` | 201 |
| T6 | Migration | Seed old-rule rows (`a b a`, `aba`, `!!!`), run migration | `a b a` kept (oldest), `aba` and `!!!` removed, keys recomputed; second run is a no-op |
| T7 | E2E | Save `Race car!` in the browser, then `racecar` | first saved; second shows "already been saved" |

**Vectors include at least:** empty, whitespace-only, punctuation-only, single letter, digits, mixed case, inner punctuation, accented (NFC and NFD), emoji-wrapped, a non-palindrome near miss (`abca`), and a long phrase.

**Existing tests that mislead or hide this bug:** backend duplicate test (`palindromes.test.ts:14`) only resubmits the identical string; replaced in TASK-004 and extended here.

## Log

- 2026-12-11 — Drafted from intake; blind audit independently found the same defects plus the NFC/NFD case.
- 2026-12-11 — Ratified by Benji: full scope, judgment on ROI, E2E everything.
- 2026-12-11 — Bug-fix milestone review: reopened and fixed in `70add21` (rule order, Korean, fingerprint re-keying that deletes only empties and duplicates, init lock); see [REVIEW-bugfixes](../REVIEW-bugfixes.md).
- 2026-12-11 — Final regression sweep passed at `07c3c28`. Done.
