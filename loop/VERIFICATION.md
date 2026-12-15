# Verification
Read before tests, mutation or verification. This is the policy; open the matching Active lesson
(`A-01`..`A-12`) for traps. Verification is the main token investment: prefer executable constraints
and real runs over prose.

## The verification contract
A new or changed contract carries one human-reviewed page:

```text
Target: one sentence a non-implementer can read
Observable behavior: 3–5 bullets, each tied to a seam
Criterion: one falsifiable test/real-app/CI claim per bullet; label the evidence level
Bad methods: 3–5 ways to be "done but wrong" (these seed the mutations)
User path: from the user's view, how to reach the behavior and what proves it (per-change feature map)
Out of scope: what this change does not verify
```
Evidence: `read` (static) never suffices; `run` is a command/test/e2e/truth check on the tree; `real`
is a fresh agent/human driving the app/endpoint and is required for a load-bearing or user-visible
claim. A criterion no run could fail is not one. For a harness change, `real` is a fresh gate run/file
read; product-app evidence is not applicable. Pin write scope: "only week X" needs another week
unchanged. Contracts accepted before 2026-12-15 keep their accepted RED/TDD plan; never rewrite them.

## Test and evidence rules
- Run `tdd` before the first production edit. RED must be an assertion/observable failure, not a
  build/compile error. Test behavior, not implementation: if every imported function returned
  `undefined`, it must fail. Never weaken, skip or delete a pin for green.
- A pin must falsify the clause itself. The observable result does not prove write scope; a value does
  not prove its source. A provenance claim imports and compares the source. A "not from X" claim
  proves X was true then; test any suggested assertion before adopting it — an always-false assertion
  is not a pin.
- Frozen-clock proofs pin both the browser and the fixture's date, cover a short month and a month-end,
  assert the server's today before navigating, and prove both drift directions. No module-level
  `new Date()`; for sub-second claims freeze only `Date` and assert the exact instant. See `A-05`,
  `A-07`.
- Open the index for the other traps (`A-03`..`A-12`); count locators and pin occlusion, keep PUT
  fields, test both layouts, prove "nothing changed" pins. A syntax-shape scan probes the same read in
  its other forms (dot, bracket, destructuring, dynamic key); a whitelist by name is not by scope.
- A state transition, retry, ordering or parser invariant ordinary tests cannot reach needs one
  property/invariant or model check, or a recorded reason it is not applicable. Before taking a
  cheaper path, check whether the contract's RED/TDD clause is normative.

## Gates, mutation and independent verification
- At close run the full `VERIFIERS.md` set. E2E runs serially on **3211**; **3211 is free before and
  after every run, including an aborted run**; **3210 is observe-only**; kill by port-verified PID.
  A concurrent-run `ECONNREFUSED` burst means rerun one spec first, not a product bug. A gate that
  modifies a tracked file failed; check the manifest, restore, rerun. Absolute `git status --porcelain`
  is stronger than tracked-clean; report the operative result without claiming the absolute form.
  Never touch the other line's `docs/prd/`. Record skips, reason and count; do not fingerprint
  mid-gate; tracked-clean is written for the post-commit tree. See `A-01`, `A-05`.
- One mutation per bad method and mandatory clause at close on final code and pins: full suite,
  rebuild when needed, keep 3211 free for web, restore bytes (md5), keep the failure log, and use the
  out-of-tree route when `review_fingerprint` freezes the surface. Record the failed test and
  assertion; a compile error is not evidence, and a rerun must not overwrite the failure log. See
  `A-08`.
- **Checker** is fresh and read-only: confirms the handoff fingerprint, runs the commands, maps each acceptance
  item to evidence, checks the mutation and does the real-app/UAT pass; it never silently retries a
  flake, weakens an assertion or replaces live evidence with a mock. Returns `ALL GREEN`, `FAILED` or
  `BLOCKED`; a long goal adds `SATISFIED_CANDIDATE` or `REPAIRABLE_FAILURE`.
- **Reviewer** runs after green, fresh, on Standards and Spec: inventories HEAD-vs-base and staged,
  unstaged and untracked paths; audits correctness, schema, concurrency, auth/privacy, performance,
  observability and regression; for high risk adds one adversarial failure mode (or verified
  independent lenses). Returns `PASS`/`BLOCK`, risk, findings and an `Attention` paragraph, writes
  nothing, trusts no summary and tests a proposed repair.
- **UAT** is a fresh agent (human for a high-stakes or taste-dependent case) driving the product;
  record the path, result and artifact. A missing child verdict is not a pass; a transport failure is
  not a round; record `independent: unavailable` when it is.

## Evidence and records
- A number asserts about the tree it measured: state the tree, re-measure when it moves, and copy
  commands exactly with their pathspecs. Pointers use a title or symbol, not a line; no PID. Check that
  a claimed assertion exists and sits where claimed; a false premise changes the premise, not the
  conclusion, and every copy is grepped (`A-09`). A causal conclusion needs evidence; otherwise write
  "cause not established" plus measurable facts. When a gate clause or pointer changes, sweep every
  copy in the contract, verifier and ledger (`A-09`). A proposal is PENDING until the human endorses
  it.
- Keep the original failing log; archive decisive evidence or inline it before close. Keep canonical
  records, pending proposals and audit events separate. A read-only reviewer or subagent submits
  candidates; only the Orchestrator writes the record and learning artifacts.
