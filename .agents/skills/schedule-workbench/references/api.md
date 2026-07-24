# Schedule Workbench CLI API

## Output

- Success: one JSON object on stdout with `ok: true`; exit code `0`.
- Failure: one JSON object on stderr with `ok: false` and `error`; non-zero exit.
- IDs use letters, digits, `_`, and `-`.
- Dates use ISO `YYYY-MM-DD`; timestamps use ISO 8601.

## Commands

| Command | Purpose |
| --- | --- |
| `workspace init --root <dir> [--name <name>] [--timezone <iana>]` | Create the JSON layout with `manual_each` policy |
| `item list --root <dir> [--include-proposals]` | Return `canonical` and optional `pending` arrays |
| `item put --root <dir> --actor human\|ai --json <json>` | Create or replace an item through policy |
| `proposal approve --root <dir> --proposal <id> --operation <id>` | Apply exactly one pending operation |
| `policy set --root <dir> --mode manual_each\|auto_apply` | Explicitly change AI write policy |

## Item input

```json
{
  "id": "release-review",
  "projectId": "project-a",
  "title": "Release review",
  "kind": "milestone",
  "plainDate": "2026-07-30",
  "status": "planned"
}
```

`projectId` and `status` are optional. Valid kinds are `milestone`, `task`, and `time_block`.
Time blocks may use `startsAt` and `endsAt`.

## Storage states

- `items/<id>.json`: canonical data visible to every reader.
- `proposals/<id>.json`: AI operations waiting for per-record approval.
- `item list --include-proposals`: effective read for UI overlays; it does not make pending data
  canonical.
- `audit/YYYY-MM/<id>.json`: applied AI write evidence.

Do not infer that a pending record has been applied merely because the UI displays it.
