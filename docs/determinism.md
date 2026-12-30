# Deterministic rules

## Routing and prompts
- Same config, message metadata, machine profile and repository base produce the same route, wake class and prompt template.
- Filenames follow one regex. Roles and allowed edges come from config.
- A role's cloud, local or hybrid placement comes from config and machine profile, never from caller text, file prose or a model guess.
- Payloads carry metadata only. Prompts are built from fixed templates, never caller free text.
- Briefs name base commit, exact edits, order, gates and stop conditions.
- Task checklists use the fixed fields `owner`, `task`, `status`, `proof` and `next`; review before sending a brief and update after every ping and merge. Public examples use placeholders only.
- Acknowledgement proves pickup. Repository state proves completion.
- Generated state files are produced by scripts, never edited by hand.
- Project specifics live in project config and templates, not adapter code.

## Wake contract
- Drive carries detail files. A wake (webhook, chat ping or UI exception) carries only a Drive link, subject and urgency plus the metadata envelope: fileId, name, createdTime, fromRole, toRole.
- One fileId maps to one route and one detail file. Duplicate wakes and browser pings are ignored by fileId.
- Cloud receivers may use a public HTTPS webhook or a wake only chat ping sent from the sender's own approved in-app browser session, or an owner approved wake only browser session recorded in config for the named project and role (wake only chat pings, revocable, no general browsing, mail, approvals, or sending as the owner). Never send as another agent.
- Local receivers cannot use the cloud Apps Script router on loopback or a private network. They use Drive polling, a private local listener or a documented human/UI exception.
- Hybrid projects choose the wake path per receiver, not per project: cloud hop uses webhook or approved browser ping; local hop uses Drive watcher, private local serve or recorded UI exception.
- Keep Drive polling as the fallback when a wake is missed, delayed or manual.
- A wake ping may include the Drive link, subject and urgency; it never carries task content, secrets, credentials or private identifiers.

## Delivery safety
- Deduplicate by fileId. Retry delivery with bounded backoff. Stop after two same gate failures.
- Public examples use placeholders only (`REPLACE`, `example-project`, generic role names) and never real names, private paths, URLs or secrets.
- `npm test` runs a hashed public text privacy scan for hidden owner, project, legacy and banned model tokens, private paths and email addresses.
