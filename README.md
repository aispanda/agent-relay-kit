# Agent Relay Kit

Reusable communication, coordination and orchestration for multi agent projects.

Status: early draft, not production. Version 0.1.0.

Requirements: Node 22 for local listener and tests. Google Apps Script for optional Drive router.

Agent Relay Kit routes work between specialised agents without broadcast confusion. Each message names one sender role and one recipient role. Adapters cover webhook, Drive polling, local HTTP APIs, headless CLIs and chat-only agents.

## Principles
- Targeted routing: one recipient per message.
- Proof over reports: acknowledgement, checks and repository state prove progress.
- Script first: routing, polling and watchdogs use no model tokens.
- Private by default: localhost or private network only for local agents.
- Bounded autonomy: agents stop and report outside scope.
- Owner decisions stay with the owner.

## Quick start
1. Copy `examples/config.example.json` to your project config.
2. Define roles, allowed channels and adapters.
3. Deploy `src/apps-script/router.gs` for Drive-to-webhook routing, or run a local adapter.
4. Send files named `YYYYMMDDTHHMMZ_from-role-to-to-role_subject.ext`.
5. Require acknowledgement and result files in handover.

## Adapters
- Webhook agent: receives signed POST with file metadata, reads content from Drive.
- Polling agent: watcher checks inbox on an interval.
- Local API agent: private HTTP service on loopback or private network.
- Headless CLI agent: local listener runs an allowlisted command template.
- Chat-only agent: direct chat line or UI watcher fallback.

See `docs/architecture.md`, `docs/determinism.md`, `docs/multi-machine.md`, `docs/security.md`, `docs/operations.md` and `templates/`.

Apps Script router serves public HTTPS receivers only. Local loopback or private network agents use Drive polling or a private local trigger, not Apps Script.
