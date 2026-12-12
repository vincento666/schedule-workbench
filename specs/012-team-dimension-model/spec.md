# 012 Team Dimension Model (Direction 2, T1)

status: accepted
accepted_on: 2026-11-20
proposed: 2026-11-20
execution_authority: ACCEPTED 2026-11-20 — the human settled this contract's Contract Gate in ONE
  questionnaire round (`ask_5d273e486152c3adcc71ae49`), taking the Orchestrator's recommendation on
  all THREE open decisions, and then accepted the contract as proposed with those rulings applied.
  The three decisions are the human's own, recorded verbatim under "Contract Gate decisions" below;
  nothing in this contract was narrowed to make it pass, and the PRD's product intent is carried
  unchanged — what the house added is falsifiable acceptance criteria, explicit non-goals, and the
  three questions the PRD itself left open.
parent_contract: none — Direction 2 is a new direction, not a supplement to 011. Its product
  intent is the team-project-workbench PRD, which lives in ANOTHER line's untracked `docs/prd/`
  directory and is READ-ONLY for this line (the human's ruling of 2026-10-24, recorded in
  `loop/TODO.md`: the PRD file stays exactly where it is and this line corrects nothing in it).

> **Orchestrator note (2026-11-20).** Direction 2's T1–T4 materialize as `specs/012-*` … `specs/015-*`
> by the human's ruling of 2026-10-24. This file is T1's behavior contract. The PRD's own text is the
> product intent; this contract is the HOUSE's version of it — the same intent, but with the
> acceptance criteria made falsifiable, the non-goals made explicit, and the open decisions written
> down as open. Nothing here narrows the PRD: where the PRD is explicit (`members[]`, `assigneeId`,
> the reused `workspace.stages`, the optional-field convention, no permission execution), this
> contract says the same thing in the house's terms. Where the PRD leaves a question open, this
> contract asks it and does NOT answer it.

## Outcome

The workbench can hold a TEAM without pretending to enforce anything about it. A workspace may
carry a list of members; an item may name one of them as its assignee; a workspace may carry the
usual four stages. None of it grants, hides, or transfers anything: there is no login, no session,
no permission check, no cross-device sync. The point is that the DATA MODEL has the team in it, so
that adding people later costs no migration.

This is deliberately a **model-first** unit. The board view that would make members visible is T2;
the CLI and the first AI workflow are T3; the metrics are T4. What T1 delivers is a model that T2,
T3 and T4 can build on, plus the evidence that it changes nothing for a workspace that never turns
it on.

## Accepted Scope

### Unit 012.1 — the team dimension, modelled but not enforced

**IN — the model (all optional, all additive, `schemaVersion` stays 1):**

1. `Workspace.members?: Member[]` where `Member = { id: string; name: string; role: MemberRole;
   agent?: boolean }` and `MemberRole` is one of **`admin` | `member` | `guest`**. The field's
   ABSENCE means the team dimension is off — that is the default state for every workspace that
   never turns it on, and the state a workspace returns to when its last member is removed.
2. `ScheduleItem.assigneeId?: string` — a reference to a `members[].id`. ABSENT means unassigned.
3. The four default stages — 待办 / 进行中 / 待评审 / 完成 — land as ordinary rows in the EXISTING
   `workspace.stages` array. No new `stageTemplate` field is introduced: the repository already
   owns an ordered workspace-level stage array with a full CRUD (`addStage` / `renameStage` /
   `recolorStage` / `moveStage` / `deleteStage`), and this unit REUSES it.

**IN — the write path:**

4. The seed is **idempotent and write-once**: it adds the four default stages only if the workspace
   does not already carry them, and it never overwrites a stage the human renamed, recoloured,
   reordered or deleted. Running it again produces no duplicate stage.
5. A member id is unique within its workspace, and an item's `assigneeId` must reference a member
   that EXISTS in that workspace — a dangling reference is rejected and the write does not land.
   Referential integrity is a data rule, not a permission rule: it says "this pointer points at
   nothing", never "this actor may not do this".

**IN — the truth layer and the evidence:**

6. The truth layer carries the team dimension in ONE spec source — the existing
   `openspec/specs/workspace-settings/` capability — through EXACTLY ONE archived change proposal.
   No second spec source is created, and no existing scenario is weakened or deleted.
7. Every claim below is pinned by an e2e pin, or — where the claim is service-level and has no
   user-visible surface — by a core unit test — and every pin is proven red by a recorded,
   reverted mutation.

**The Contract Gate's three decisions, settled by the human on 2026-11-20** (see "Contract Gate
decisions" below for the record):

- **DECIDED-1** — the team dimension turns on through ONE explicit action on the EXISTING settings
  surface; that same action writes the first member (`role: admin`) and seeds the four default
  stages. The member's name is whatever the human types (default 我). A workspace that never turned
  it on is never written to.
- **DECIDED-2** — `admin` / `member` / `guest` is enough for this round: the three values are STORED
  and never consulted, and "project-level visibility" (Jira-style project+issue two-layer
  permissions) is explicitly out of scope.
- **DECIDED-3** — the stage list needs NO versioning in this round; concurrent-Agent idempotency and
  conflict rules belong to T3, where the Agent identity is specified.

## Objective Acceptance

Each item is written so that a pin can FAIL it. The item numbers are the acceptance items the
Checker audits against.

1. **The workspace carries an optional `members[]`, and an old workspace file is unchanged.** A
   workspace file without `members` parses under the new schema and keeps every existing field
   byte-identical; `schemaVersion` is still `1`; there is no migration step anywhere in the
   repository for it.
2. **The item carries an optional `assigneeId`, and an item without one renders exactly as
   before.** With no `assigneeId`, every existing view — the matrix, the calendar, the table, the
   timeline, the week agenda and the month grid — renders byte-identically to how it renders on the
   tree before this unit.
3. **The four default stages are seeded once, and the seed is idempotent.** Seeding a workspace
   twice yields the same four stages and no duplicates; a stage the human renamed, recoloured,
   reordered or deleted is not resurrected or overwritten by a second seed.
4. **The team dimension turns on only through an explicit action; nothing turns it on by itself.**
   Opening a workspace that never had it writes NOTHING: no member is added, no stage is seeded,
   no file changes. The explicit action is the one on the EXISTING settings surface (DECIDED-1),
   and it writes the first member and the four default stages in ONE pass.
5. **A member id is unique, and a dangling `assigneeId` is rejected.** Two members may not share
   an id; an item whose `assigneeId` names a member that does not exist is rejected and the write
   does not land (the record is unchanged on disk).
6. **The team dimension is removable, and removing it returns the workspace to "off".** Removing
   the last member leaves the workspace with no `members` field — the same state it had before the
   dimension was turned on — and the seeded stages are left alone (a stage is removed with the
   existing `deleteStage`).
7. **Nothing is enforced.** `role` and `agent` are STORED and never CONSULTED: there is no login,
   no session, no auth middleware, no cross-device sync, and no behaviour anywhere in the app
   depends on a member's role. A pin may show the field surviving a write; it may not show the
   field changing what the app does.
8. **The truth layer carries it once.** `openspec/specs/workspace-settings/` gains the team
   dimension's requirements through EXACTLY ONE archived change proposal; no other spec source is
   touched, and no existing scenario is weakened or deleted.
9. **Every claim is proven.** Each of items 1–8 is pinned (e2e pin, or core unit test where the
   claim is service-level) and each pin is proven red by a recorded, reverted mutation that fails
   AT THE ASSERTION — not a compile error, not a timeout.

## RED/TDD Plan

- **RED** — the pins exist before the model does: the fields are not in the schema, the seed does
  not exist, and the write path accepts a dangling `assigneeId`. Every pin fails at its
  assertion.
- **GREEN** — the optional fields and their schema entries, the idempotent seed, the uniqueness
  and referential-integrity rules, and the write path that carries them.
- **REFACTOR** — the seed is extracted so that idempotence is a property of the FUNCTION, not of
  the call site; the member id and role types are named exports, so the service layer can
  validate an untyped value that arrives at the HTTP boundary (the shape 010.1 established for
  `weekStart`).

## Non-goals

- **No permission execution of any kind.** No login, no session, no auth middleware, no
  visibility filtering, no per-role behaviour anywhere.
- **No "project-level visibility".** Jira-style project+issue two-layer permissions are not
  modelled and not expressed by `role`; the three role values are stored and never consulted
  (DECIDED-2).
- **No cross-device sync.** One browser session, one local workspace, exactly as today.
- **No `schemaVersion` bump and no migration.** The repository has no migration mechanism and does
  not need one; the PRD's own §6 re-scoped this after checking the repository's convention.
- **No change to any existing field's meaning**, and no change to how any existing view renders an
  item that carries no `assigneeId`.
- **No new view, and no new dependency.** The board view is T2; the CLI / skill and the first AI
  workflow are T3; the capability-items and self-assessments model is T4.
- **No new write path.** Any write that touches a member, an item's assignee or the stage list
  goes through the repository's EXISTING write paths (`putItem`, the workspace route, the stage
  CRUD) and is therefore bound by the existing `aiWritePolicy` + proposal / approval chain.
- **Nothing from `docs/prd/`** is modified, staged or committed. That directory is another
  line's untracked drafts.

## Deferred — explicitly NOT in this unit

- T2's board view: the columns (stages), the swimlanes (assignees), the WIP hints, the card
  content and the visual baseline.
- T3's Agent-facing surface: the CLI / skill, the `--json` outputs, the Agent identity, and the
  first AI workflow (status inspection + risk flags + weekly draft) — which must stay read-only.
- T4's metrics and the capability model (`capabilityItems` / `selfAssessments`).
- Jira-style project+issue two-layer permissions (DECIDED-2: not modelled this round).
- Stage-template versioning against concurrent Agent writes (DECIDED-3: T3, with the Agent
  identity).
- Cross-workspace member directories, member avatars, and anything resembling an org chart.

## Source Of Truth And Assumptions

- **The PRD is the product intent** (`docs/prd/2026-10-20-team-project-workbench-prd.md`, §5-T1
  and §6). It is read-only here. Its §6 model increment is this contract's §"Accepted Scope"
  item 1–3, and its §13 items 1–2 are DECIDED-2 and DECIDED-3.
- **The repository's optional-field convention is the implementation constraint**: `actualMinutes`
  → `estimatedMinutes` → `endsDate` were three consecutive evolutions that each added an optional
  field and left `schemaVersion` at 1; `timelineRank` (unit 011.4) is the fourth. This unit adds
  the fifth and sixth the same way.
- **The truth layer's capability for this is `workspace-settings`** — the workspace's own
  configuration surface already lives there (`weekStart`, `dailyCapacityMinutes`), and the team
  dimension is workspace configuration.
- **Assumption to check at build time**: whether the workspace write route can carry a
  `members` array at all (the item route's read-modify-write shape, which unit 011.4 audited for
  the same reason, is the precedent for reading the route before designing the write).

## Verification

The gates this unit must pass, each on the tree the unit's product source is in:

- the root suite (`pnpm run test`), the three typechecks (`pnpm run typecheck`,
  `pnpm --filter web run typecheck`, `pnpm --filter @schedule-workbench/core run typecheck`),
- the FULL browser E2E suite (`pnpm --filter web exec playwright test`) — the decisive gate — and
  the focused spec for this unit's pins,
- `pnpm --filter web run build:gate`, `openspec validate --specs`,
- the write-isolation gates (`git diff --exit-code && git diff --cached --exit-code`, and the stray
  artifact check over the source and test paths), the distDir restore, and the 002 baseline PNGs
  byte-identical,
- 3210 is the human's UAT server: **observed only**, never started, stopped or restarted; 3211 is
  free before and after every Playwright run, and the e2e gates run **serially**.

## Contract Gate decisions

**Settled by the human on 2026-11-20 in ONE questionnaire round (`ask_5d273e486152c3adcc71ae49`).
These are the human's decisions. The Orchestrator's recommendation was taken on each of the three,
and it is recorded below only so that the choice is traceable — it is not the authority.**

### DECIDED-1 — the team dimension turns on through ONE explicit action on the EXISTING settings surface

**The decision.** The EXISTING settings surface (`SettingsPopover`, already the host for
`dailyCapacityMinutes` and `weekStart`) gains ONE explicit action that turns the dimension on: it
writes one initial member (`role: admin`, `agent?: false`) and seeds the four default stages in the
same pass. The member's name is whatever the human types (default 我). Opening a workspace that
never turned the dimension on writes NOTHING.

**Why (the PRD's own grounds).** The PRD found that the existing settings surface is the ready host
for team settings and needs no new UI, and that the default stages land on FIRST USE rather than at
creation. This decision keeps both: the action is explicit, and it is neither a migration nor a
side effect of opening a workspace.

**Rejected alternatives.** B (model and service layer only, no UI in this unit) would have left the
claims service-level with no observable surface in the app; C (a new workspace is born with a
member and the four stages) would have made the seed happen at CREATION — a weaker reading of the
PRD's 首次使用, and it would make new workspaces differ from today.

### DECIDED-2 — three `role` values are enough for this round

**The decision.** `admin` / `member` / `guest` is enough: the three values are STORED and never
consulted, and "project-level visibility" — Jira-style project+issue two-layer permissions — is
explicitly out of scope and is written into the Non-goals. If a later unit needs them, the optional
field can grow without a migration.

**Rejected alternative.** B (add a fourth role value or a `scope` field now) would have widened the
field surface for a visibility concept that nothing in this round executes.

### DECIDED-3 — the stage list needs NO versioning in this round

**The decision.** No versioning: the seed is idempotent and write-once (acceptance item 4), the
existing stage CRUD is the only way to change a stage, and concurrent-Agent idempotency and
conflict rules belong to T3, where the Agent identity and the idempotency contract are specified.

**Rejected alternative.** B (version the stage list now) would have answered a real concurrency
question by designing a conflict protocol in a product that has no Agent yet.

## Acceptance Of This Contract

**ACCEPTED 2026-11-20** by the human in the questionnaire `ask_5d273e486152c3adcc71ae49`: the three
Contract Gate decisions above were settled (the Orchestrator's recommendation was taken on each),
and the contract was accepted as proposed with those rulings applied. The PENDING markers this file
carried while it was a proposal are replaced by DECIDED-1…DECIDED-3 above, and the header carries
`status: accepted` with `accepted_on`.

The contract's evidence ledger is `specs/012-team-dimension-model/tasks.md`. The
`openspec/changes/012-*/` increment and the truth layer's ONE archived proposal follow acceptance
and are created by the unit's Builder — there is exactly one spec source, and the truth layer's
change lands as EXACTLY ONE archived proposal carrying the team dimension into
`openspec/specs/workspace-settings/`.

## Post-acceptance waiver — the stage seed's delete-all path (2026-12-10)

**WAIVED, NOT MET — for ONE path only, by the human's ruling of 2026-12-10.**

**The clause.** Acceptance item 3 states that the four default stages are "seeded ONCE" and that the
seed "overwrites no stage the human renamed, recoloured, reordered or deleted".

**The path where it cannot hold.** The human deletes ALL FOUR default stages, turns the team
dimension OFF (removing the last member) and turns it ON again. The seed writes the four defaults
again.

**Why nothing inside this contract's scope can avoid it.** Acceptance item 6 REQUIRES that removing
the last member leaves NO `members` field, so the workspace cannot distinguish "never turned on"
from "turned off"; the PRD's §6 forbids a new stage field and this contract's scope allows exactly
two new fields (`members[]`, `assigneeId`); and the repository's audit trail is ITEM-scoped (`before`
and `after` are items), so it cannot mark a workspace-level seed. There is no durable marker anywhere
in scope.

**The human's ruling (2026-12-10).** The human answered the Orchestrator's questionnaire with
"按你的建议推进", whose recommendation on this question was to record the path as
**WAIVED, not met**, for that ONE path only.

**What still holds and must stay pinned.** A renamed, recoloured or reordered default is never
overwritten; a default the human deleted is never resurrected while any of the four default ids
remains in the list; and the turn-on is a NO-OP on a workspace where the dimension is already on, so
deleting a stage while the dimension is on can never resurrect it.

**What this is NOT.** It is not a rewriting of item 3, and it is not a claim that item 3 is met: on
that one path its two sub-clauses are WAIVED and are recorded as such. The contract's acceptance text
is byte-unchanged.

**What the unit must do with it.** The unit's ledger row must list this path in its disclosed gaps,
and the pin for item 3 must NOT claim coverage of it.
