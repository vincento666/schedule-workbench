# Deferred Harness Work

This is a capability backlog, not an automatic execution queue and not permission to act.

Rows that were resolved, the rows the 20-row cap forced out, and the original text of every
rewritten cell, are verbatim in `loop/TODO-ARCHIVE.md`.

| Capability | Activation evidence | Initial state |
|---|---|---|
| Host Hook registration | Current Codex, Claude Code, or OpenCode configuration verified without overwriting existing settings | Not registered by template copy |
| Fresh-context review | Verified independent dispatch, read-only scope, evidence return, and failure fallback | Same-context review cannot claim fresh |
| State drift automation | Proven need and a deterministic check between contract, CURRENT, STATE, and verifier declarations | Manual audit only |
| Context pack budget that fits a real contract | A pack that renders for every role without a manual bypass, and a stated rule for when the contract or verifier anchors must be narrowed | Total default 96000 B and Active Lessons cap 24000 B, after three silent truncations of the newest lessons |
| Gate logs that survive their own re-run | A gate script that keeps the PREVIOUS run's artifact when it is re-run, so a later run cannot destroy the evidence of an earlier one | The closure gate script truncates its log at start (`: > "$LOG"`), so re-running it destroyed the first run's artifact |
| Scope manifest built from real pathspecs | `split_scope` splits the prose `frozen_scope` on commas, so the git pathspecs match nothing and `changed_path_count` is 0 regardless of `base` | Empty manifest; `base` steers only the diff fingerprint |
| Ledger cells that carry a literal pipe | A ledger form that renders a cell containing a literal pipe without truncating it | A cited command in a ledger cell should be pipe-free where an equivalent exists; where a literal pipe is unavoidable, escape it for the table AND give the raw form |
| Evidence rows that carry no diff fingerprint | A ledger whose rows carry the verdict but never a diff fingerprint | 011.1's Reviewer and closure rows still carry two fingerprints (`24c35a4d…`, `0a689774…`); the human WAIVED the rule for those two rows on 2026-10-23 and the waiver does not extend to later rows |
| Change-surface fingerprint that ignores other lines' untracked files | A fingerprint over the paths THIS work line changed | The fingerprint's path stream adds every untracked file, so another line's untracked `docs/prd/*` sit inside this line's `review_fingerprint`; an edit there invalidates it |
| A child turn that ends without its verdict | A background sub-agent turn that stops before its final report must be detectable as "no verdict yet" — the STANDING rule is in `AGENTS.md` | 2026-10-23 (011.1's Reviewer trust audit): three consecutive Reviewer turns ended `status: succeeded` with no report |
| A grab strip wider than the narrowest legal bar | A measured free grab area on the narrowest legal bar, and a drag activation threshold that does not exceed it | The 16px floor bar's free body is 2 CSS px (measured 2026-10-23) and dnd-kit activates only on a move > 8px |
| The Active Lessons cap compares CHARACTERS while it is named BYTES | A cap whose unit is the unit its name claims | `loop/context-pack.sh` compares the Active section's CHARACTER count (`${#body}`) with `LOOP_CONTEXT_LESSONS_MAX_BYTES`, so the cap grants more room than its name says |
| A transport failure on a settings write shows no inline error | A write that never reaches the server still shows its field's inline error | 2026-10-24 (VH.2): `adapter.updateWeekStart` awaits an unguarded `fetch`, so the rejection escapes as an unhandled `TypeError: Failed to fetch` |
| The remaining unchecked `Object.entries` downcasts outside the settings surface | Every option lookup derived from a names map by type | 2026-10-24 (VH.2's Checker F-6): `web/app/components/inspector.tsx` still casts `Object.entries(...)` for `kindNames`, `statusNames` and `modes` without checking it |
| The tier commit's document-level hook is not namespaced | A tier commit that cannot be triggered by an element outside the timeline | 2026-10-25 (VH.2's Reviewer F-4): the tier commit is a window CAPTURE-phase `click` listener keyed on `data-tier-option`, acting on ANY element carrying that attribute |
| A count in an evidence row that carries no tree label | A verifier that rejects an evidence row whose counts are not bound to the tree they were measured on | 2026-10-25 (VH.2's Reviewer F-2): a ledger row's gate figures were bound to a tree that no longer collects the same tests |
| Sub-agents that cannot use the guarded edit tool | A dispatched read-only sub-agent that must make a temporary, reverted PRODUCT-source mutation | 2026-11-10 (VH.3's Checker R-2): a `verifier`-profile sub-agent has no edit/write tool, so it made its reverted mutation with byte-exact Python edits |
| A frozen date the e2e harness does not know about | A harness whose SERVER-side today follows the browser clock | 2026-11-14 (011.5's Checker F-1): the harness pins the server's today to `2026-07-22` (`SCHEDULE_WORKBENCH_TODAY`), so a frozen browser date BEFORE it makes the fixture overdue |
| A record that states a ruling nobody gave | A scan that fails when a record describes its own proposal as a ruling | 2026-11-14 (the verification-hygiene unit's Checker M-1): a rewritten post-acceptance ruling called the Orchestrator's reading "the human's ruling" while four other places still said PENDING |
| A standing constraint with no home in the lessons family | A decision by the human on where the 008.1 constraint lives | The Active section is at its 12-block / 22000 B budget and the inbox's 90-day clock rejects a judgment last seen on 2026-08-27; the paragraph's former copy is verbatim in `loop/CURRENT-HISTORY.md` |

Move an item into a trial only through an accepted contract and human authorization appropriate to
its risk.
