# Lessons archive

One-line pointers for every lesson that left `loop/LESSONS.md`. A pointer records WHERE the lesson's
content went, so the history survives without being read by any Loop: the Active section carries the
distilled rules, the root `AGENTS.md` carries the always-loaded ones, and the entry's own subject
(contract, ledger, RepoWiki page) carries the rest.

This file is never read by `loop/context-pack.sh` and is not a gate. It exists so that the inbox can be
emptied rather than accumulated.

## 2026-11-05 — the first drain (the human's ruling: digest, then delete)

The Candidate Inbox held 18 real entries (7 `promoted`, 11 `inbox`) and the Active section measured
23649 B / 28 blocks against a 24000 B cap — 351 B of headroom, which is the condition under which the
harness silently truncates the newest lesson. The human's ruling made the drain mechanical: a digested
entry is DELETED from the inbox, and its pointer is archived here instead. After the drain the section
measures 22944 B / 22 blocks and the inbox is empty.

- 2026-10-23 — dropped from the inbox as a unit-history narrative whose canonical statement the truth layer and 011's contract already carry; its RepoWiki page is still owed. Destination: openspec/specs/timeline-view/spec.md and specs/011-gantt-time-axis/spec.md — the canonical statement; the map's sources are timeline-layout.ts, timeline-view.tsx and workspace.tsx. Context: Slice 011, unit 011.2 — the timeline module's interaction model after 011.1's continuous
- 2026-10-21 — superseded by a later entry and deleted. Destination: the 2026-10-25 "a REFUTATION IS A RESULT" entry below — its point (b) was falsified by react-dom 19.2.8, and its unguarded-fetch hazard is a loop/TODO.md backlog row. Context: Slice 010, unit 010.2 — the settings popover's 周起始 control, a CONTROLLED native `<select>`
- 2026-10-23 — merged into the Active section and deleted. Destination: ## Active Lessons — the Playwright label-matching block. Context: Slice 011, unit 011.1 — the acceptance clause "every new string comes from
- 2026-10-24 — promoted to the Active section and deleted. Destination: ## Active Lessons — "a pin that claims nothing changed must be able to SEE a change". Context: VH.1 — the truth-layer pins of the rollover dialog's outside click, and the verification-hygiene
- 2026-10-24 — promoted into the Active section; the inbox copy was deleted per the 2026-11-05 ruling. Destination: ## Active Lessons — "Before writing a criterion, check the DOMAIN PRECONDITION it silently assumes". Context: the verification-hygiene contract's VH.1.2 criterion and the human's post-acceptance ruling.
- 2026-10-24 — promoted into the Active section; the inbox copy was deleted per the 2026-11-05 ruling. Destination: ## Active Lessons — the mutation-proof block (the out-of-tree route is MANDATORY when the write surface is FROZEN, because the house write guard refuses every product write). Context: the verification-hygiene unit's audits over a frozen surface.
- 2026-10-24 — promoted into the Active section; the inbox copy was deleted per the 2026-11-05 ruling. Destination: ## Active Lessons — the "kill processes only by port-verified PID" block. Context: the e2e harness's self-isolation on port 3211.
- 2026-10-24 — promoted into the Active section; the inbox copy was deleted per the 2026-11-05 ruling. Destination: ## Active Lessons — the optimistic-UI e2e block. Context: e2e pins that wait on a write the product may REFUSE.
- 2026-10-24 — promoted into the Active section; the inbox copy was deleted per the 2026-11-05 ruling. Destination: loop/TODO.md and loop/VERIFIERS.md — the "diff_fingerprint travels in the handoff message, never inside the evidence file" rule; its Active block was itself pruned on 2026-11-05. Context: the verification-hygiene unit's commits and their evidence rows.
- 2026-10-24 — promoted into the Active section; the inbox copy was deleted per the 2026-11-05 ruling. Destination: ## Active Lessons — the claims-written-into-records block. Context: the incremental Reviewer's re-audit of VH.1's post-repair surface.
- 2026-10-24 — promoted into the Active section; the inbox copy was deleted per the 2026-11-05 ruling. Destination: ## Active Lessons — the live-geometry pin block. Context: VH.1.4's pin on a timed multi-day span's edge resize.
- 2026-10-25 — merged into the Active section and deleted. Destination: ## Active Lessons — the dnd-kit block. Context: VH.2.3 — the tier control's first click after a dnd-kit drag ends, and the repair round that
- 2026-10-25 — merged into the Active section and deleted. Destination: ## Active Lessons — the claims-written-into-records block; the react-dom mechanism it records is RepoWiki-shaped and is carried by that block. Context: VH.2b — the controlled-revert question the verification-hygiene contract asked ("reproduced and
- 2026-10-25 — merged into the Active section and deleted. Destination: ## Active Lessons — the "before believing a pin is proven" block. Context: the VH.2 Reviewer's F6 — a full-suite failure in the e2e test "011.1 timeline: the view opens on
- 2026-10-25 — merged into the Active section and deleted. Destination: ## Active Lessons — the claims-written-into-records block (the `current-basis` hash covers every line except the stripped ones). Context: writing VH.2's reviewed `review_fingerprint` into `loop/CURRENT.md`.
- 2026-10-29 — digested into the root AGENTS.md; the inbox copy was deleted per the 2026-11-05 ruling. Destination: root AGENTS.md — "门禁子句不写易失标识符（PID 之类）". Context: the verification-hygiene unit's and slice 011's gate clauses that read "3210 = PID 53795 and untouched"
- 2026-10-29 — digested into the root AGENTS.md; the inbox copy was deleted per the 2026-11-05 ruling. Destination: root AGENTS.md — "记录不写未确立的因果"; its second clause (a command that reports the CURRENT state cannot prove a PAST event) is carried by the Active claims block. Context: records written while the environment changed under them
- 2026-10-29 — digested into the root AGENTS.md; the inbox copy was deleted per the 2026-11-05 ruling. Destination: root AGENTS.md — "增量复核：子任务没交出裁决块不算通过" and "记录用索引/指针，减少重复". Context: an eight-round incremental Reviewer chain over one records write surface
- Active block “diff_fingerprint travels in the Builder/Checker handoff…” — left the Active section on 2026-11-05: loop/TODO.md carries the rule near-verbatim ("The house rule is that `diff_fingerprint` travels in the Builder/Checker handoff message and NEVER inside the evidence file it describes"), and the block's second paragraph survives in loop/VERIFIERS.md as "a commit cannot contain its own hash"; VERIFIERS.md also carries the human's waiver of the rule for 011.1's two closed rows. Context: 
- Active block “e2e for timer/sound UI…” — left the Active section on 2026-11-05: all three of its clauses are carried — the AudioContext stub counting `oscillator.start` and the "~1s of real margin around the fake-clock landing point" range assertion are in `web/e2e/focus-timer.spec.ts`, and "fast-forward with `page.clock runFor`, never real waits" is in the Active section's module-level-`new Date()` block ("page.clock runFor still costs real wall-clock time; size timeouts from measured runtimes with generous multipliers"). Context: 
- Active block “A gate result is only the result of the WINDOW it ran in…” — left the Active section on 2026-11-05: its rule was distilled into the root AGENTS.md — "门禁结论只对它的运行窗口成立". Context: 
- Active block “A structural "nothing unexpected is painted here" assertion…” — left the Active section on 2026-11-05: generalised by the new "nothing changed must SEE a change" block. Context: 
- Active block “Adding a resize handle REMOVES that strip…” — left the Active section on 2026-11-05: its general clause was MERGED into the pre-existing label-measurement block, which already carried the waiver clause; the incident story is that block's own. Context: 
- Active block “In the item model only a `time_block` may carry…” — left the Active section on 2026-11-05: the truth layer's timeline-view spec carries the item-model rule. Context: 
