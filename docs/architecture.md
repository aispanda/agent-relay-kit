# Architecture

## Roles
Owner decides. Coordinator plans, briefs, reviews and verifies. Reviewer validates scoped high-risk work. Executor implements on a branch. Third perspective drafts or audits in parallel. Escalation handles hardest bounded work.

## Topology
Define allowed directed edges in config. Example:
coordinator <-> reviewer
coordinator <-> third-perspective
coordinator <-> executor
third-perspective <-> executor (scoped, coordinator copied)
No other edges unless owner adds them.

## Message contract
Filename: `YYYYMMDDTHHMMZ_from-role-to-to-role_subject.ext`
Inside file: From, To, Subject, Date, owner words when approval is claimed, scope, gates, stop conditions.
Payloads carry metadata only: fileId, name, createdTime, fromRole, toRole. Content stays in Drive or repository.

## Flow
Plan -> scoped validation -> brief -> acknowledgement -> execution branch -> checks -> coordinator review -> scoped final review -> merge -> report with caught_by.
