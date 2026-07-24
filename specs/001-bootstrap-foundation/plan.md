# 001 Implementation Plan

1. Initialize the workspace directory and `workspace.json`.
2. Add canonical item writes and `manual_each` proposal operations.
3. Add per-operation approval, `auto_apply`, and audit events.
4. Wrap the JSON CLI in a project-local Codex skill.
5. Run the full verifier set and record exact evidence.

The CLI, future web UI, and future model adapter must call the same domain/application layer.
Browser code will not write arbitrary local files directly.
