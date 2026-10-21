# Deferred Harness Work

This is a capability backlog, not an automatic execution queue and not permission to act.

| Capability | Activation evidence | Initial state |
|---|---|---|
| Host Hook registration | Current Codex, Claude Code, or OpenCode configuration verified without overwriting existing settings | Not registered by template copy |
| Fresh-context review | Verified independent dispatch, read-only scope, evidence return, and failure fallback | Same-context review cannot claim fresh |
| Cost telemetry and circuit breaker | Host usage telemetry, measurable budget, stop API, attempt ledger, and exhaustion behavior | Manual/not-applicable only |
| Time report-only trial | Stable signal, cursor, deduplication, owner, report destination, kill switch, and supervised runs | Scheduler disabled |
| Proactive bounded action | L1 trial quality plus least privilege, allowlist, rollback, verifier, and explicit authority | No automatic writes or delivery |
| Deployment and production observation | Real environment, owner, rollout/rollback, monitoring, privacy, and incident path | Not connected |
| External feedback loop | Real user/data/operations source, interpretation owner, cadence, and product re-entry gate | Not connected |
| State drift automation | Proven need and a deterministic check between contract, CURRENT, STATE, and verifier declarations | Manual audit only |
| Context pack budget that fits a real contract | A pack that renders for every role without a manual bypass, and a stated rule for when the contract or verifier anchors must be narrowed instead | Default raised to 64000 on 2026-10-21 and the fastest-growing derived section (Active Lessons) capped at 8000 B with a marker naming the canonical file — the pack needs 45450 B and the 24000 default made the harness's first step fail for every role; the underlying bound is still unset. **2026-10-21 (slice 010's closure): the 8000 B cap was set BELOW the section's actual size (~12000 B), so the pack silently truncated the newest lessons — including the three slice 010 learned — and an agent could not tell what it was missing. The cap is now 16000 B (the section is ~14700 B) and the pack renders about 55 KB of the 64000 B budget — a deliberately APPROXIMATE figure, because the records that state it also change the pack's size** |
| Active Lessons prune pass | A rule for what leaves the Active Lessons when the section outgrows its cap: which blocks are merged, and by which signal a rule stops being current | The section holds 22 blocks and is now over the 8000 B cap it was given; every lesson is still current, so nothing was dropped — the cap was raised instead, and the section will keep growing until a prune rule exists |
| Gate logs that survive their own re-run | A gate script that keeps the PREVIOUS run's artifact when it is re-run, so a later run cannot destroy the evidence of an earlier one | The closure gate script truncates its log at start (`: > "$LOG"`), so re-running it destroyed the first run's artifact — the 23:45–23:48 run's 283-passed-plus-1-skipped evidence now survives only inside the second run's own diff dump. Each run should write to a distinct file, and a re-run should keep the earlier log |
| Scope manifest built from real pathspecs | `split_scope` splits the prose `frozen_scope` on commas, so the git pathspecs match nothing and `changed_path_count` is 0 regardless of `base` | Empty manifest; `base` steers only the diff fingerprint |
| Ledger cells that carry a literal pipe | A ledger form that renders a cell containing a literal pipe without truncating it, decided by the house | The 010.1 row carries three literal pipe characters inside a code span (the `grep -rn` command whose pattern holds "monday" and "sunday"); GFM splits a table cell on an unescaped pipe, so a renderer drops the overflow and the cell reads truncated. The pipe is deliberately NOT escaped: in this house's own convention an escaped pipe IS the BRE alternation while a bare pipe is the literal, so escaping it would silently change the meaning of the cited command — and the ledger is read as raw text, where the command must stay byte-accurate |

Move an item into a trial only through an accepted contract and human authorization appropriate to
its risk.
