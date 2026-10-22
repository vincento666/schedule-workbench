# Loop Recovery Snapshot

## Current Checkpoint

- Objective/contract: Slice 8 (010 Week Start Reachability) under
  `specs/010-week-start-reachability/spec.md` — accepted by the human on 2026-10-21, as drafted.
  State: **CLOSED 2026-10-21 — SATISFIED WITH ONE CLAUSE WAIVED BY THE HUMAN** (not SATISFIED
  outright). The slice's execution authority is spent and no next unit is accepted.
- **What 010 delivered.** 010.1 (`241c3a7` + `8bec3e7` + `e66dfee` + `ed2b748`) — the workspace **write
  path** for `weekStart`: a core `setWeekStart` mirroring `setDailyCapacityMinutes` (validated with the
  new named `weekStartSchema`, so an invalid value throws before any write), `PATCH /api/workspace`
  accepting `weekStart` alongside `dailyCapacityMinutes` (both optional, at least one required, ALL
  validation before any write, invalid → 400 and nothing written), an adapter method mirroring
  `updateDailyCapacity`, and the prototype's `commitWeekStart` — deliberately NOT pushed onto the undo
  stack. 010.2 (`cace228`) — the **周起始 field** in the settings popover: a native `<select>`
  (周一 / 周日) that commits on change and is CONTROLLED by the prop, with the client re-reading the
  server's answer (`loadState()`) because the matrix's 28-day window is computed server-side in
  `/api/state`; the zh-CN strings in `strings.ts`; the `.popover-field select` CSS rule; five e2e pins;
  an axe scan over the open popover; and the `workspace-settings` truth layer updated through the
  change-proposal → archive route (1 RENAMED + 3 modified scenarios).
- **Evidence.** 010.1: three mutation proofs (M1, M2, M3) plus RED 1 and RED 2; one REAL defect found
  and fixed inside the unit (the millisecond-resolution `updatedAt` pin — now a frozen clock and an
  exact instant). 010.2: RED 1 (the locator resolved to 0 elements) → GREEN 1 → RED 2 (no
  `role="alert"` element) → GREEN 2 → M4 (the control renders but does not commit → the Sunday window
  pin red at `Expected: "2026-07-19" / Received: "2026-07-20"`, the refused-commit pin red, the 周一
  control green — 2 failed / 3 passed) → M5 (the control's value hardcoded → the new "the control shows
  the committed value" pin red at `Expected: "sunday" / Received: "monday"` while the window pins stayed
  green — 1 failed / 4 passed). Every temporary mutation was restored byte-identically.
- **Verdicts.** 010.1 Checker `ALL GREEN` / `SATISFIED_CANDIDATE` (twice), 010.1 Reviewer `PASS` /
  `Goal trust: PASS` (no code defect). 010.2 Checker `ALL GREEN` / `SATISFIED_CANDIDATE` (no Blocker,
  no Major, no behavior defect; ONE Minor record finding — the "green from the start" wording — fixed in
  the ledger). **Slice-level Reviewer `PASS` / risk low / `Goal trust: PASS`**, review mode unified
  (`independent-lenses-unavailable`), 7 low findings: F-1, F-2 and F-6 fixed, F-7 fixed with its own
  mutation proof, and F-3, F-4 and F-5 deferred with their reasons. The Reviewer reached the intended
  slice verdict INDEPENDENTLY and stated that no criterion was quietly narrowed, no gate weakened and no
  defect was hidden. **Then the closure write went to an incremental Reviewer**, because it changed the
  reviewed surface: round 1 returned BLOCK (one medium blocker — the records claimed the tracked
  write-isolation form was clean while the gate log read `GATE_TRACKED_CLEAN_EXIT=1` — plus six low
  findings), round 2 returned `PASS` / risk low / `Goal trust: PASS` once those were fixed, and its
  three remaining remedies were applied in the closure commit `1e89c34`.
- **The one waiver (2026-10-21, "豁免该项").** Acceptance item 9's clause "the final `git status
  --porcelain` is empty" is **WAIVED, not met** — it cannot hold while another line's live,
  still-unaccepted `docs/prd/` drafts stay in the tree, and 010's contract forbids touching them. The
  criterion text is NOT re-written (`specs/010-week-start-reachability/spec.md:202` still reads it),
  and the waiver is recorded in the slice ledger, `loop/CURRENT.md`, `loop/STATE.md` and
  `loop/VERIFIERS.md`'s 010 section — deliberately NOT in the OpenSpec truth layer, which carries
  BEHAVIOR truth. The REST of item 9 is MET and verified: root vitest 32 files / 212 tests, three
  typechecks exit 0, the full Playwright suite 284 passed, `build:gate` exit 0, `web/next-env.d.ts`
  still importing `./.next/dev/types/routes.d.ts`, 3210 untouched (PID 53795) and 3211 free.
- **Compound Gate done.** Two increments were FOLDED into existing Active Lessons rather than appended
  (the derived section is read on every Loop entry): the core-rebuild lesson became "a mutation proof
  must run against the code it mutated", with the WEB-side twin added (confirm 3211 is FREE before a
  web-side mutation proof, because `reuseExistingServer: !process.env.CI` silently serves the previous
  `.next-e2e` build); and the "narrowing a claim" lesson now counts a `file:line` POINTER as a copy of
  the claim. ONE NEW standalone lesson was added — a gate result is only the result of the WINDOW it
  ran in (the e2e suite's real-clock guards skip one focus-timer pin between 23:45 and 00:45 local, so
  a run in that band reports N-1 passed + 1 skipped with exit 0). One candidate was HELD in the
  Candidate Inbox, not promoted (the controlled-revert dependency — mechanism-derived, not
  reproduced). NO-PROMOTION for four further signals, and nothing went to `AGENTS.md`.
- **Where the slice stands in git.** The slice's closure commit is `1e89c34` — ten paths (nine record
  and test files plus the added Product Re-entry draft); the untracked `docs/prd/` drafts were NOT
  staged, NOT committed and NOT touched. The pointer commit that follows advances `base` to that
  commit and rewrites `review_fingerprint` over the new base in the same commit. **The tracked
  write-isolation form was OBSERVED to pass after the closure commit**: `git diff --exit-code` exit 0
  and `git diff --cached --exit-code` exit 0, with `git status --porcelain` showing only `?? docs/` —
  so the STRICT form still fails on exactly the waived cause and nothing else. That was the state at
  `d4882a5`. **The PRD-storage write-back (2026-10-22) is a new tracked change on top of it**,
  so the tree is dirty again by exactly its own paths until its commit lands; the pointer commit
  after it re-observes the form and records what it observes, and advances `base` to the write-back
  commit, so `review_fingerprint` is recomputed in that same commit (`base` is not stripped from the
  fingerprint stream).
- **Deferred, deliberately NOT closed:** the slice Reviewer's F-3 (the unchecked `Object.entries`
  downcast), F-4 (the shared error line's cross-clear) and F-5 (the controlled-revert dependency), all
  recorded in the ledger's 010.2 row; the carried-forward 007/009 open points (the FilePanel
  inspector-rail observation, the four deferred engineering candidates, the three 009-era unpinned
  truth-layer scenarios, the `.local-data/default-workspace` note — see
  `.omx/drafts/2026-10-20-slice-010-product-reentry.md:66-67` and `:86-99`, and
  `specs/009-view-consistency-completion/spec.md:85`).
- **Closed after 010, on 2026-10-22:** `loop/spec-flow.md`'s PRD-storage convention — written
  back by the 010/011 closure line from the surviving copy `docs/prd/README.md`, after the human
  confirmed that the convention belongs to that line and that the team-project-workbench line does
  not write `loop/spec-flow.md` and, since the human's 2026-10-21 roll-back, has left `loop/`,
  `specs/` and `openspec/` unchanged. 010 itself did NOT close it (its contract forbids touching
  `docs/prd/`). The write-back changed no product source, no truth layer and no contract;
  `docs/prd/` stays untracked and untouched by this line. **It needed no new contract:** it changed
  no product behavior, no truth layer and no acceptance evidence, and the human's 2026-10-22 ruling
  is its authority; it was reviewed as a records change before commit.
- **Next bounded action:** the **Product Re-entry Review** — recommend the next candidates from the
  accepted roadmap, the delivery evidence and the known risks, and state `no recommendation` if the
  evidence is insufficient. It must NOT create a canonical PRD/spec, issue, PR, merge or product change
  without NEW authorization; a selected direction returns to Open Loop for alignment and a Contract Gate.
  The draft belongs in `.omx/drafts/`. **It is drafted**: `.omx/drafts/2026-10-21-slice-011-product-reentry.md`
  recommends Direction 1 (close the verification and hygiene debt, no new product surface) and names
  Direction 2 (the team-project-workbench direction) as available but needing a product-intent
  conversation first. It creates NO canonical PRD, spec, issue, PR, merge or product change; one
  thing waits on the human — whether Direction 2 is wanted now. (The PRD-storage convention for
  `loop/spec-flow.md` was settled on 2026-10-22 and is no longer waiting on anyone.)
- **Harness facts on record.** `loop/hooks/pretool.sh`'s write guard reads a `status` field from
  `loop/CURRENT.md`, but the house had only ever written `state` — so the guard refused EVERY
  product-source write and the check was inert; `loop/CURRENT.md` now carries `status` as well (it is
  stripped from the diff fingerprint, so writing it never invalidates a reviewed surface). The
  context pack's derived **Active Lessons cap was set BELOW the section's own size** (8000 B against
  ~12000 B), so the pack had been silently truncating the newest lessons since that cap landed — an
  agent could not tell what it was missing, and the three lessons 010 learned were among the hidden
  ones. The cap is now 16000 B (the section is ~14700 B), the pack renders about 57 KB of its 64000
  budget — a deliberately APPROXIMATE figure, because the records that state it also change the
  pack's size — and a prune rule for the section is a deferred capability in `loop/TODO.md`. The
  `split_scope` manifest defect (the git pathspecs match nothing, so `changed_path_count` is 0
  regardless of `base`) stays a deferred capability in `loop/TODO.md`.
  `loop/spec-flow.md`'s PRD-storage convention is no longer missing: it was written back on
  2026-10-22 (see above).
- Process notes: fingerprints are handoff-carried and are not written into the evidence file — the
  Checker's independent recomputation disagreed with the Builder's, so a recorded fingerprint is not
  evidence; and `cmd | tail && echo OK` takes tail's exit code — gate commands get an explicit
  `set -o pipefail`, an untruncated log, and `PATH="/opt/homebrew/bin:$PATH"`. One Orchestrator per
  worktree writes `CURRENT.md` / `STATE.md` / `VERIFIERS.md` / learning artifacts; a parallel session
  acted as Orchestrator on this worktree on 2026-10-20 and was rolled back by the human.

Replace this checkpoint rather than appending a progress log.
