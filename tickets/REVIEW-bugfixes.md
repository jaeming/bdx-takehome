# Bug-fix milestone review (BUG-001 – BUG-010)

| Field | Value |
|-------|-------|
| Range reviewed | `9ffff5e..8be6473` (code only; tickets and process files excluded) |
| Reviewers | Three blind reviewers (correctness; rugged/security; test honesty) and one red team in an isolated worktree with its own stack and databases |
| Blindness | Each agent read only the README spec, `openapi.yaml`, and the tickets' Acceptance criteria sections |
| Adjudicated by | Lead, 2026-12-11 |
| Fixes verified at | `07c3c28`: `npm run verify:all` green (205 backend, 123 frontend, 32 rule tests, 32 E2E); live UI and API checks below |

About 60 findings were reported; many overlapped (the missing query timeout and the migration's over-deletion were each found by three or four agents). They reduce to the distinct issues below. Every accepted finding was reproduced by the lead or demonstrated by a reviewer's mutation, fixed test-first, and, where the fix is a guard, mutation-checked.

## The most important finding

The ratified normalization rule was "NFKD, remove marks, lowercase". The lead implemented lowercase first and wrote the README to match the code, so the spec drifted to fit the bug. Consequences the reviewers proved on the live API: styled capitals (`𝐗𝐐𝐗`, `ℍxℍ`) were saved as duplicates of plain words, `ℍannah` and `ΣΟΣ` were rejected, and Korean syllables (`토마토`) were split into jamo and rejected. Fixed in `70add21`; the README now states the corrected order and why.

## Verdicts

| Finding | Found by | Verdict | Ticket | Fix |
|---------|----------|---------|--------|-----|
| Rule lowercases before NFKD: styled capitals bypass duplicates; `ℍannah`, `𝓛𝓮𝓿𝓮𝓵` rejected | all four | Accepted, reproduced | BUG-003, BUG-002 | `70add21`: NFKD → lowercase → fold `ς` → NFKD → strip marks → letters/digits → NFC; 10 new shared cases, checked against an independent Python implementation |
| Greek final sigma: `ΣΟΣ` rejected, `σ`/`ς` distinct | correctness, red team | Accepted, reproduced | BUG-003 | `70add21` |
| Korean syllables split into jamo and rejected | rugged, red team, honesty | Accepted, reproduced | BUG-003 | `70add21` (final NFC recomposition) |
| Migration deletes rows that still have letters (`토마토`, `ﬁxﬁ`, `½`, `™`) | all four | Accepted, reproduced. No wrongful deletion had occurred on real data: the dev run removed only duplicates and empties | BUG-003 | `70add21`: delete only empty keys and newer duplicates; keep and warn for rows that no longer pass; log each removal with its reason |
| Keys depend on the runtime's Unicode version: the same word saved twice after a Node change | red team | Accepted, reproduced | BUG-003 | `70add21`: the database records a `rule/unicode` fingerprint and re-keys when it changes |
| Re-key UPDATE without WHERE can overwrite rows inserted concurrently | correctness | Accepted | BUG-003 | `70add21`: `LOCK TABLE … SHARE ROW EXCLUSIVE`; UPDATE limited to selected ids |
| Concurrent startups on a fresh database crash (DDL before the lock) | correctness, rugged, red team | Accepted, reproduced | BUG-003 | `70add21`: session advisory lock around all DDL, re-keying, and seeds; test starts four processes at once; mutation (no lock) fails 3/3 |
| No query timeout: a stalled connection or held lock hangs the API; `/health` reported down when the database was up | all four | Accepted, reproduced | BUG-006 | `13402f7`: `query_timeout` and `statement_timeout` 3 s; distinct 503 "Database did not respond in time."; real-pool tests (silent socket, freezing proxy, held lock); mutation (no timeouts) fails |
| Outage tests used a fake repository | honesty | Accepted, reproduced | BUG-006 | `13402f7`: the real-pool tests above |
| Client hang-up (`ECONNRESET`) logged as a database outage | red team | Accepted, reproduced | BUG-006 | `13402f7` |
| `53300`, `EHOSTUNREACH`, `ENETUNREACH`, `EPIPE` answered 500 | rugged, correctness | Accepted | BUG-006 | `13402f7` |
| Invalid UTF-8 silently saved as U+FFFD; non-UTF-8 charsets accepted | rugged, correctness | Accepted, reproduced | BUG-005 | `78e9129`: strict UTF-8 JSON parser |
| Bidi controls let the list display a different word (`stressed‮desserts` shows "stressedstressed") | rugged, red team | Accepted, reproduced | BUG-005, BUG-002 | `78e9129`, `e510741` |
| Bad URLs, oversized headers, unparseable requests answer in Fastify's shape or with empty bodies | rugged, correctness, red team | Accepted, reproduced | BUG-005 | `78e9129`: `frameworkErrors`, `clientErrorHandler` |
| Non-object bodies, DEL/C1 controls, trimming, length in code points untested | honesty | Accepted (mutations survived) | BUG-005 | `78e9129`: tests |
| Frontend enables Save for input the server refuses (tab, > 500 characters) | rugged, correctness, red team | Accepted, reproduced | BUG-002 | `e510741`: the UI applies the server's limits with specific messages |
| "Invalid" styling not asserted | honesty | Accepted | BUG-002 | `e510741` |
| No fetch timeout; "0 saved total" shown during a hung first load | red team | Accepted, reproduced | BUG-009 | `89524f8` |
| A failed reload after a save, and a save clearing a load error, untested | honesty | Accepted (mutations survived) | BUG-009 | `89524f8`: tests |
| Text typed during a save is wiped | rugged, correctness, red team | Accepted, reproduced | BUG-004 | `7ec5184` |
| Page beyond the last page after the total shrinks | correctness | Accepted | BUG-004 | `7ec5184` |
| Failed save keeping the page, and double-submit, untested | honesty | Accepted (mutations survived) | BUG-004 | `7ec5184` |
| Invisible caret: clicks, Tab, and arrows move where text goes; Tab-refocus selects and replaces the word | correctness | Accepted, reproduced | BUG-007 | `11abf12`: caret pinned to the end (the field is type-and-Backspace, as its hint says) |
| Invisible characters render as blank boxes | red team | Accepted | BUG-007 | `11abf12`: marked boxes |
| Success announcement not asserted | honesty | Accepted | BUG-007 | `11abf12` |
| One giant grapheme (300 leading jamo) widens the page at any width | red team | Accepted, reproduced | BUG-010 | `1b3b4d6`: grid columns bounded with `minmax(0, 1fr)`; boxes and items contain overflow |
| Wrap test passes when the word is clipped, not wrapped | honesty | Accepted (mutation survived) | BUG-010 | `1b3b4d6`: asserts no internal overflow and several lines; clip mutation fails |
| Order test cannot tell the full clause from `ORDER BY id DESC` | honesty | Accepted (mutation survived) | BUG-008 | `07c3c28` |

## Not acted on, with reasons

| Finding | Verdict |
|---------|---------|
| Offset pagination repeats an item when someone saves between page loads | Accepted as a known limitation; keyset pagination was scoped out. Documented in the README API section |
| `Host: localhost:80@evil.com` and absolute-form request targets pass the Host check | Rejected: browsers cannot send either, so DNS rebinding remains blocked |
| Homoglyphs from other scripts (Cyrillic `а` in `Kayak`) save as distinct words | Rejected: the rule deliberately accepts any script; such words are different palindromes |
| Pool exhaustion answers "Database unavailable." | Kept: from the client's view the database is unavailable; the log records the precise cause |
| Re-keying a very large table at startup loads every row | Accepted as a known limitation at this scale; it runs only when the rule or Unicode version changes |
| A browser on a different Unicode version than the server may disagree on rare new characters | Accepted: the server is authoritative and re-keys on change; the UI may occasionally misjudge a brand-new character |

## Process lessons

- The lead's own verification (red-first tests, E2E, browser QA) passed all of this; four independent agents found roughly 30 real issues in it, including a spec drift the lead had written into the README.
- Mutation testing by the honesty reviewer was the sharpest instrument: every "mutation survived" finding became a test that now fails on that mutation.
- During the fixes the lead committed once with E2E red, because the commit gate (`npm run verify`) excluded E2E. `npm run verify:all` now runs everything CI runs and is the gate.
- The re-key ran on the dev database the moment `db.ts` was saved, because the dev server reloads; the lead had not taken a backup first. It removed three reviewer-created duplicates, as specified. Backups precede any data-affecting change from here on.
