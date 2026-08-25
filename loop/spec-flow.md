# PRD, Spec, And Change Contracts

This file selects the smallest sufficient contract. Existing project conventions and accepted
facts take precedence; do not install a second canonical spec system by default.

## No Explicit Goal: Demand Discovery

When no goal has been accepted, use a bounded `Turn` in Open Loop and perform read-only discovery
before classifying a change. Inspect only evidence available through accepted local or connected
sources:

- governing instructions, project overview, RepoWiki, roadmap, existing PRDs/specs, and issue
  history when available;
- current users, product capabilities, constraints, known incidents, and accepted decisions;
- user feedback, product/operations data, and production signals only when genuinely connected;
- code, tests, and delivery gaps as supporting evidence, not automatic proof of product value.

Return a **Demand Discovery Brief** containing:

```text
Evidence:
Candidate needs or opportunities:
Affected users and value hypothesis:
Confidence and assumptions:
Unknowns or contradictions:
Recommended next discovery question or candidate:
```

If evidence cannot support a candidate, state `no recommendation` and ask only the smallest bounded
questions needed to continue. Do not create a canonical PRD, spec, issue, code change, schedule, or
external action during this step. After a human selects or authorizes a candidate, align the
requirement, use `grill-me` when material uncertainty remains, and then follow the applicable path
below. This is initial Open Loop discovery, not Product Re-entry and not an unattended External
Feedback automation.

## Change Classification

| Change | Minimum Open Loop artifact | PRD | Spec |
|---|---|---|---|
| New feature or major product change | problem, target user, value, success measure, scope, non-goals, risks, acceptance | normally required | required |
| Known bug fix | reproduction, expected/actual behavior, impact, regression test, frozen repair scope | not required | lightweight change contract unless behavior/architecture changes |
| Bounded optimization | baseline, target, constraints, trade-off, measurement method | not required | lightweight change contract unless behavior/architecture changes |

## Minimum SDD Capability

File names and CLIs are project choices. Before Closed Loop, the selected contract system must
provide requirement/problem provenance, observable behavior and boundaries, objective acceptance,
verification and evidence, lifecycle truth, and traceability from requirement/problem -> behavior
contract -> current work item -> verifier -> evidence. Add plan/tasks only when project complexity
needs them; neither may replace the behavior contract.

## New Feature Path

```text
evidence/idea -> requirement alignment -> grill-me when uncertainty remains
-> to-prd or equivalent local PRD -> human accepts PRD
-> project-selected spec -> Contract Gate -> Closed Loop
```

If no issue tracker is configured, keep a local PRD draft and do not claim it was published. The PRD
defines value and product intent; the spec defines buildable behavior, architecture decisions,
acceptance, and execution units.

Use the project's existing spec system. If none exists, a minimal local fallback is:

```text
specs/<change-id>/
  spec.md   # behavior, scope, acceptance
  plan.md   # optional: material architecture/migration decisions
  tasks.md  # optional: bounded units, status, and evidence links
```

OpenSpec is valid when the project explicitly selects it. A trial may compare the same change in
both formats, but must choose one canonical source afterward; never maintain permanent dual writes.

## Lightweight Change Contract

For a bug fix or bounded optimization that does not change product semantics, public behavior,
architecture, data model, permissions, or security boundary, use one repository-relative contract
file selected by the project. It must state:

- change type and expected/actual behavior or baseline/target;
- frozen scope and non-goals;
- objective acceptance and evidence location;
- RED/TDD plan for code behavior changes;
- verifier commands/capabilities and stop/escalation rules.

Set `contract: <relative-path>` in `CURRENT.md`. If the change reveals a product-value, public
contract, architecture, data, permission, or security decision, return to Open Loop and upgrade the
contract before continuing.

## Active Traceability Fields

`CURRENT.md` points `contract` + `contract_anchor` at accepted behavior, optional `parent_contract`
at a broader contract, optional `work_items` + `work_item_anchor` at task decomposition,
`verifier` at the check recipe, and `evidence_location` at observed receipts. Do not point
`contract` at `tasks.md`.

CURRENT also uniquely owns current unit, status, last run, Checker/Reviewer verdicts, review
fingerprint, limits and next. Orchestrator replaces these at transitions and resets closure
evidence before the next product write; no other always-used file mirrors them.

## Progress Ownership

Do not create one global `progress.txt` for multiple changes. Keep:

```text
loop/CURRENT.md          # sole compact runtime authority and pointers
loop/STATE.md            # replaceable human recovery checkpoint; no machine lifecycle fields
<accepted spec>/tasks.md # feature/slice progress when the spec format provides it
<artifact location>      # raw verification and review evidence
```

For long or multi-unit Goals, `CURRENT.md` also records attempt/TTL/budget policy and the next unit;
it does not duplicate behavior requirements or become a progress log.

## Skill And TDD Gate

Before invoking a named skill, run `hooks/skill-preflight.sh <skill>`. For code implementation,
`tdd` is the unique required TDD method skill and must be both available and actually invoked. The
PreTool Hook only checks availability and contract readiness; Checker verifies the real RED evidence.

Fallbacks are allowed only when the accepted project contract permits them. Never claim a missing
tracker, official CLI, independent reviewer, CI target, or deployment capability was used.
