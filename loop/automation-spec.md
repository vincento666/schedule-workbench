# Automation Specification

This file is the activation contract for Time or Proactive loops. It is not a scheduler and grants
no authority by existing.

enabled: false
shape: UNRESOLVED
signal: UNRESOLVED
cadence: UNRESOLVED
cursor: UNRESOLVED
deduplication: UNRESOLVED
authority_level: report-only
allowlist: UNRESOLVED
denylist: secrets, credentials, production, irreversible-actions
budget_telemetry: UNRESOLVED
max_attempts: UNRESOLVED
kill_switch: UNRESOLVED
notification_route: UNRESOLVED
rollback: UNRESOLVED
run_log: UNRESOLVED
proven_runs: 0

## Readiness Levels

- **L0 Draft**: documented adapter only.
- **L1 Report**: real read-only runs update external state; no product writes.
- **L2 Assisted**: bounded writes use an accepted contract, isolated execution when needed,
  independent verification, limits, review, and human-observable delivery.
- **L3 Unattended**: Time/Proactive execution has proven signals, cursor/deduplication, least
  privilege, telemetry, circuit breaker, run history, rollback, notification, and explicit action
  allowlists.

Begin new automation at L1. Promote only from real supervised evidence. High-frequency cadence must
be justified by signal latency and measured cost; scaffolding and readiness documents are not proof.
