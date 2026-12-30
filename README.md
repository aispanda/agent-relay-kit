# Agent Relay Kit

A small adapter based relay for targeted messages between specialised agents and people.

## Quick start

1. Copy `examples/config.example.json` to your project config and replace every `REPLACE` placeholder.
2. Set `AGENT_RELAY_SECRET` in the environment or secret manager, then choose adapters and allowed edges.
3. Pick a connector: deploy `src/apps-script/router.gs` for public HTTPS receivers, or run `src/local-listener/server.mjs` for loopback or private network receivers.
4. Send a file using the naming pattern in [For AI agents](#for-ai-agents); require acknowledgement and result files in handover.

Requirements: Node 22 for the local listener and tests; Google Apps Script for the optional Drive router.

## Adapters

| Adapter | Role | Main files |
| --- | --- | --- |
| Webhook | Receives signed metadata POST for a role. | `src/apps-script/router.gs` |
| Drive poll | Watcher checks inbox on an interval and deduplicates by fileId. | `examples/config.example.json`, `docs/operations.md` |
| Local API | Signed HTTP listener answers 202, validates route and fileId, and runs an allowlisted command once. | `src/local-listener/server.mjs`, `src/shared/route.mjs` |
| Headless CLI | Local listener runs a configured command template with runtime bounds. | `examples/config.example.json`, `docs/security.md` |
| Chat only | Direct chat line or UI watcher fallback. | `docs/multi-machine.md` |

## Deterministic rules

- One filename pattern defines sender and recipient roles; roles and allowed edges come from config.
- Payloads carry metadata only, and prompts come from fixed templates.
- Process each fileId once, cap concurrency, and stop after two failures on the same gate error.
- Briefs name base commit, exact edits, order, gates and stop conditions.

## Security and privacy

- Keep secrets, tokens, private project details and real folder IDs out of Drive, chat, repo and logs; use placeholders in examples and templates.
- Prefer HMAC SHA256 signatures, bind local services to loopback or a private network, and keep agent ports private.
- Never pass payload text to a shell; allowlist command templates and treat file content as data.

## Templates

- `templates/brief.yaml`: scoped work request with base, edits, order, gates and stop conditions.
- `templates/acknowledgement.md`: pickup proof with run, start time and branch.
- `templates/run-report.md`: result, checks, proof and open items.
- `templates/handover.md`: From, To, Subject and Date handover with scope, result, proof, blockers and next step.
- `templates/machine-profile.example.json`: machine adapters, bind address, workspace root and secret source.

## Docs

- `docs/architecture.md`: roles, allowed graph, message contract and flow.
- `docs/determinism.md`: deterministic routing and failure rules.
- `docs/security.md`: secrets, signatures, binding and tool limits.
- `docs/operations.md`: watchdog, retries, deduplication and metrics.
- `docs/multi-machine.md`: project and machine portability.

## Status

Early draft, not production. Version 0.1.0. Interfaces and templates may change.

## For AI agents

Read these first, in order:

1. `README.md`
2. `docs/architecture.md`
3. `docs/determinism.md`
4. `docs/security.md`
5. `docs/operations.md`
6. `examples/config.example.json`
7. `templates/brief.yaml` and `templates/handover.md`

- Config path: default `examples/config.example.json`; override with the `AGENT_RELAY_CONFIG` environment variable. Replace every `REPLACE` placeholder before use.
- Message filename: `YYYYMMDDTHHMMZ_from-role-to-to-role_subject.ext` (example: `20261230T1408Z_coordinator-to-executor_brief.yaml`). Inside: From, To, Subject, Date, scope, gates and stop conditions.
- Allowed edges: read `allowedEdges` from the active config. The example permits coordinator <-> reviewer, coordinator <-> executor, coordinator <-> third-perspective, and third-perspective <-> executor (scoped, coordinator copied). No other direct edges unless the owner adds them.
- Stop and report if scope, source or permission is unclear, if the same gate fails twice, or if a decision belongs to the owner. Keep secrets out of Drive, chat, repo and logs.
