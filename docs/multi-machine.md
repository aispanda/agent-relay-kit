# Multiple projects and machines

Each project has its own config, inbox, handover, roles and allowed edges.
Each machine has a profile naming available adapters, agent wake class (cloud or local), bind address, workspace root and secret source.
Adapters are interchangeable: webhook, Drive polling, local API, headless CLI, chat only or approved browser ping.
No adapter assumes one operating system, one model, one repository or one cloud account.
Local services bind to loopback or a private network. Secrets stay in environment, keychain or secret manager.
A project can move machines by copying config and templates, then pointing adapters at the new machine profile.

## Cloud, local and hybrid placement

See the single [cloud, local and hybrid matrix](architecture.md#cloud-local-and-hybrid-agents) in the architecture doc for placement rows, inbound and outbound wake paths, and browser session rules.

## Routing rules
- Upload the detail file to Drive before sending the wake. The wake carries only the Drive link, subject and urgency.
- Keep Drive polling as the fallback for every role, including cloud roles.
- Deduplicate every wake by fileId.
- A local agent behind a private network uses `drive-poll`, a private local listener or an approved UI exception; it does not receive the public Apps Script router.
- A cloud agent may ping another cloud agent from its own approved in-app browser session, or an owner approved wake only browser session recorded in config for the named project and role (wake only, revocable, no general browsing, mail, approvals, or sending as the owner). That ping is a wake, not a decision, approval or scope change.
- Examples use placeholders only; no real names, private paths, webhook URLs or secrets belong in public files.
