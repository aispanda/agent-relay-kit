# GATES.md template

Copy this file into a repository as `GATES.md` and replace every `REPLACE_*` with an exact executable command for that repository. Role rules stay repo-neutral; commands live here.

Every gate named in a brief must map to one executable command below. A command must exit 0 on pass and nonzero on failure. Paste each command and its last 5 output lines into the report. If a gate has no command, record `NOT RUN`; do not dispatch a brief that claims that gate.

## Required gates

- Full clone check: `git rev-parse --is-shallow-repository` must print `false`.
- ID and strict CSV check: `REPLACE_ID_AND_CSV_STRICT_COMMAND`
- Unit, type and lint check: `REPLACE_UNIT_TYPE_LINT_COMMAND`
- Generated-file drift check: `REPLACE_GENERATOR_CHECK_COMMAND`
- Browser and play/runtime proof: `REPLACE_BROWSER_PLAY_COMMAND`
  - Fold any Storybook or component play assertions into this single executable command, or add a separate executable command `REPLACE_STORYBOOK_PLAY_COMMAND` here. Never list `Storybook play tests` as a prose-only gate.
- Privacy scan with a salted hashed term list and seeded fixtures: `REPLACE_PRIVACY_SCAN_COMMAND`
- Seeded negative fixture that must fail: `REPLACE_NEGATIVE_FIXTURE_COMMAND`

## Always-on checks

- `git status` shows no untracked files outside the brief `edits` allowlist.
- Every new check has a seeded failing fixture, and the report shows its output.
- If any gate fails twice with the same error, stop with status `GATE_FAILED` and paste both outputs.

## Gate format for briefs

`gates` in `brief.yaml` lists command ids or exact shortcuts defined in this file. Define any shortcut in the same repository PR that adds the gate. Do not dispatch a brief with a placeholder gate name.
