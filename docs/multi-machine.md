# Multiple projects and machines

Each project has its own config, inbox, handover, roles and allowed edges.
Each machine has a profile naming available adapters, agent wake class (cloud or local), bind address, workspace root and secret source.
Adapters are interchangeable: webhook, Drive polling, local API, headless CLI, chat-only or approved own-browser ping.
No adapter assumes one operating system, one model, one repository or one cloud account.
Local services bind to loopback or a private network. Secrets stay in environment, keychain or secret manager.
A project can move machines by copying config and templates, then pointing adapters at the new machine profile.

## Cloud, local and hybrid placement

| Placement | Receiver wake options | Detail path | Rules |
|---|---|---|---|
| Cloud role | Signed webhook to a public HTTPS endpoint; or a wake-only chat ping from the sender's own approved in-app browser | Shared Drive file plus repository record | Sender uses only its own browser/session; never borrow another session; wake contains link, subject and urgency only |
| Local role | Drive watcher/poll; private local listener on loopback or a private network; or a documented human/UI exception | Shared Drive file plus repository record | No public webhook; do not expose local ports; the cloud Apps Script router cannot reach loopback or private addresses |
| Hybrid project | Per hop: webhook/own-browser ping for a cloud receiver; Drive watcher/private local serve/UI exception for a local receiver | Shared Drive files usable by both sides | Record any UI exception; do not assume a wake path that works one way works in reverse |

## Routing rules
- Upload the detail file to Drive before sending the wake. The wake carries only the Drive link, subject and urgency.
- Keep Drive polling as the fallback for every role, including cloud roles.
- Deduplicate every wake by fileId.
- A local agent behind a private network uses `drive-poll`, a private local listener or an approved UI exception; it does not receive the public Apps Script router.
- A cloud agent may ping another cloud agent from its own approved in-app browser session. That ping is a wake, not a decision, approval or scope change.
- Examples use placeholders only; no real names, private paths, webhook URLs or secrets belong in public files.
