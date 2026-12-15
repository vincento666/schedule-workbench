# loop-align — Checker record

## Pass 1 — candidate (FAILED)

Checker result: FAILED on the candidate tree. All five commands were re-run; the tree was moving
during the first pass and a Python cache artifact appeared outside the IN list.

Per acceptance items: 1 PASS, 2 PASS, 3 PASS (growth then measured +247/-289, net -42), 4 PASS
(13/13 old read-surface files verbatim), 5 PASS, 6 FAIL (no final Reviewer verdict), 7 FAIL (Gate
Report still CANDIDATE with pending verdicts and stale measured numbers).

Defects:

- D1 [Major] `report.md` still had CANDIDATE, Checker PENDING and Reviewer round 2 PENDING.
- D2 [Major] report figures were measured before the last FLOW/VERIFICATION edits.
- D3 [Major] untracked `__pycache__` files appeared outside the IN list while the first check ran.
- D4 [Minor] the contract's IN-list amendment had no recorded human acceptance.

Disposition: D1/D2 were filled/re-measured at close; D3 was removed and the final commands were run
on a stable tree; D4 was resolved by reverting the scope amendment and the three out-of-scope docs.

## Final pass — ALL GREEN

Re-checked on the stable tree after the revert and the record repairs. No files were modified. A
scratch mirror with the final Checker line inserted ran `python3 specs/loop-align/verify.py` to exit
0; the only open check in the real tree is the final Checker line that the Orchestrator fills after
the verdict.

Per acceptance items: 1 PASS; 2 PASS; 3 PASS (net -41); 4 PASS (13/13 archived); 5 PASS; 6 PASS
(Checker ALL GREEN, Reviewer round 4 PASS, rounds 1–3 BLOCK recorded); 7 PASS once the report's
final verdict lines are filled.

No product tests or e2e were run because no product source changed; the contract marks product-app
evidence not applicable. The final Git scope check confirms the three supporting docs
(`loop/spec-flow.md`, `loop/repowiki/README.md`, `loop/hooks/README.md`) remain untouched and the
original IN/NOT IN is restored.
