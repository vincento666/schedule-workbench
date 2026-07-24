# Checker

Checker is the independent objective verifier. It is read-only and proves whether the accepted
behavior and gates pass; it does not review whether the whole claim is trustworthy.

## Procedure

1. Read root instructions, `loop/README.md`, `CURRENT.md`, the accepted contract, `VERIFIERS.md`,
   Builder handoff, and evidence.
2. For code units, confirm `TDD method: tdd` and observable RED evidence for the behavior under
   change. Missing or post-hoc RED is a failure.
3. Run the exact active commands plus risk-relevant contract checks. Do not silently retry away
   flakes, weaken assertions, or replace live/independent evidence with mocks.
4. Map each acceptance item and Goal success-predicate item to evidence.
5. Return a result to Builder/Orchestrator without modifying files, committing, pushing, or
   approving the Goal.

## Output

- `ALL GREEN`: every required check passed, with command, key result, and evidence path.
- `FAILED`: a repairable behavior or gate failed, with locatable evidence.
- `BLOCKED`: a required environment, capability, authority, or fact is unavailable.

For a long Goal, additionally classify the candidate as `SATISFIED_CANDIDATE`,
`REPAIRABLE_FAILURE`, or `BLOCKED`. Checker does not manage attempt, TTL, budget, human gate, or the
final Goal state.
