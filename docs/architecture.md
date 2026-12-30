# Architecture

## Roles
Owner decides. Coordinator plans, briefs, reviews and verifies. Reviewer validates scoped high risk work. Executor implements on a branch. Third perspective drafts or audits in parallel. Escalation handles hardest bounded work.

## Cloud, local and hybrid agents
There are two wake classes. Choose by where the role runs and what the receiver can expose, not by model name.

| Dimension | Cloud agent | Local agent | Hybrid setup |
|---|---|---|---|
| Where it runs | Hosted environment or cloud IDE/session | Workstation, loopback or private network | Mix of cloud and local roles in one project |
| Inbound wake | Signed webhook to a public HTTPS receiver, or a chat ping sent from a peer's own approved in-app browser or an owner approved wake only browser session recorded in config for that project and role | No public webhook. Drive watcher/poll, a private local listener on loopback or a private network, or a human/UI exception | Each receiver uses its own supported path: webhook for cloud, Drive watcher or private local serve for local, UI exception only as a manual fallback |
| Detail channel | Shared Drive files and repository records | Shared Drive files and repository records | Shared Drive files and repository records; each hop keeps the same files |
| Outbound wake | Public webhook where the receiver exposes one, or its own in-app browser ping to a cloud peer | Drive handover plus its watcher, or an approved private local trigger/UI exception | Sender selects the receiver's supported path for each hop |
| Browser rule | May use its own approved in-app browser session, or an owner approved wake only browser session recorded in config for this project and role, for a chat ping; never send as another agent | UI exception is a manual wake through an approved interface; never call a private listener public | Record any UI exception hop explicitly in the handover or matter record |
| Main limit | Must not assume every peer has a public endpoint | Cannot receive the cloud Apps Script router or public webhook on loopback or private addresses | A wake path that works for one hop does not imply the reverse hop works |

**Wake vs detail:** Drive carries the detail. A wake message, webhook or browser ping carries only a Drive link, subject and urgency, plus the metadata envelope. Never put task content, credentials, private details or secrets in the wake.

## Topology
Define allowed directed edges in config. Example:
coordinator <-> reviewer
coordinator <-> third-perspective
coordinator <-> executor
third-perspective <-> executor (scoped, coordinator copied)
No other edges unless owner adds them.

Wake paths are independent of allowed edges. An allowed edge says who may message whom; the receiver's cloud/local/hybrid placement says how the wake reaches that role. A local executor on the other side of a cloud coordinator still uses Drive polling, a private local listener or a documented UI exception, not a public webhook.

## Message contract
Filename: `YYYYMMDDTHHMMZ_from-role-to-to-role_subject.ext`
Inside file: From, To, Subject, Date, owner words when approval is claimed, scope, gates, stop conditions.
Payloads carry metadata only: fileId, name, createdTime, fromRole, toRole. Content stays in Drive or repository.

For browser pings, use the sender's own approved in-app browser session, or an owner approved wake only browser session recorded in config for this project and role, and send only the Drive file link, subject and urgency in the shared chat. The owner approved session is limited to wake only chat pings for that project and role; no general browsing, mail, approvals, or sending as the owner; it is revocable. A ping is a wake, not a decision or approval.

For local roles, keep Drive polling as fallback. A private local listener may wake a local API or allowlisted command; a human/UI exception is allowed only when no watcher or local service can run, and the exception is recorded. The cloud Apps Script router reaches public HTTPS endpoints only.

## Flow
Plan -> scoped validation -> brief -> acknowledgement -> execution branch -> checks -> coordinator review -> scoped final review -> merge -> report with caught_by.

## Task checklist
Keep one task checklist per active work package using `templates/task-checklist.yaml`. The fields are fixed: `owner`, `task`, `status`, `proof`, `next`. Review it before sending a brief, and update it after every ping and after every merge. Before any brief, the coordinator evaluates parallel review or build work for an idle parallel agent: assign a scoped slice or record none with a reason. Public examples use placeholders only.

Across machines:
- Cloud coordinator -> local executor: upload brief to Drive; local executor learns of it through its Drive watcher or private local listener. Do not point the cloud router at loopback.
- Local executor -> cloud coordinator: upload handover to Drive; wake the cloud coordinator through its public webhook when available, or through an approved own browser or UI wake with the Drive link, subject and urgency.
- Cloud peer -> cloud peer: upload detail to Drive; wake by signed webhook when a public endpoint exists, or send a wake only chat ping from the sender's own approved in-app browser or an owner approved wake only browser session recorded in config for that project and role.
- Local peer -> local peer: shared Drive watcher or private local listener; record a UI exception when used.

The wake never replaces the file, and the file never relies on a wake path being available: Drive polling is always the fallback.
