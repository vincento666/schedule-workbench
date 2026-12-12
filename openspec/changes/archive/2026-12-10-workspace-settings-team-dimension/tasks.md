## 1. The model

- [x] 1.1 Add the OPTIONAL `members[]` to the workspace schema, with its member type and the
      `admin` / `member` / `guest` role enum; `schemaVersion` stays 1 and there is no migration
- [x] 1.2 Add the OPTIONAL `assigneeId` to the item schema, beside the item's other optional
      fields
- [x] 1.3 Give the four default stages FIXED ids and a pure, exported `seedDefaultStages` whose
      idempotence is a property of the FUNCTION

## 2. The write path

- [x] 2.1 `enableTeamDimension` — the ONE explicit action: the first member and the four default
      stages in ONE write, and a NO-OP on a workspace where the dimension is already on
- [x] 2.2 `addMember` / `removeMember` / `setMembers` — the member management, with the id
      uniqueness rule in the schema and the last member's removal taking the `members` field with
      it
- [x] 2.3 The referential rule inside `putItem`, the single item write funnel, so it binds every
      path that writes an item
- [x] 2.4 The item route carries `assigneeId` forward on every other write, and the workspace
      route takes the one extra field — no new write path, no new route

## 3. The surface

- [x] 3.1 The ONE control on the EXISTING settings surface: a member-name input pre-filled with 我
      and a button, both disabled once the dimension is on
- [x] 3.2 Every new user-visible string lives in `web/app/lib/strings.ts`

## 4. The archive

- [x] 4.1 Validate the change (`openspec validate workspace-settings-team-dimension`)
- [x] 4.2 The truth file is in its pre-change state, so the archive applies the delta cleanly
- [x] 4.3 Archive the change and re-paste the `## Purpose` preamble by hand if the tool drops it
- [x] 4.4 `openspec validate --specs` passes with the corrected capability truth

## 5. Proof

- [x] 5.1 The truth file's diff against its pre-change state is EXACTLY the intended change — the
      three requirements it carried are byte-identical and the team dimension is ADDED
- [x] 5.2 The truth layer's promises are pinned by the unit's pins, each proven red by a recorded,
      reverted mutation
