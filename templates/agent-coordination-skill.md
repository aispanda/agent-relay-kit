# Agent coordination skill (lean template)

Use this template when several roles coordinate through shared Drive files and wake paths. Replace every `<placeholder>` and `REPLACE_*` value before use. Keep public copies generic: no real names, private paths, URLs, credentials or model names.

## Roles

| Role | One-line job | Default wake class |
|---|---|---|
| `owner` | Decides scope, risk acceptance and approvals | Human/UI exception |
| `coordinator` | Plans, writes briefs, verifies work and reports to owner | Cloud webhook or own-browser ping |
| `reviewer` | Reviews scoped high-risk work and evidence | Cloud webhook or own-browser ping |
| `executor` | Runs one active work package, opens the PR, merges only when green | Cloud webhook or local Drive watcher |
| `third-perspective` | Drafts or audits in parallel when assigned | Cloud webhook or own-browser ping |
| `escalation` | Handles hardest bounded work when triggered | Cloud webhook or local headless runner |

## Channels and wake paths

- **Detail channel:** shared Drive inbox and handover folders, plus repository records. Put the brief, handover, report and evidence in files.
- **Wake channel:** link, subject and urgency only. Never put task details, secrets or private identifiers in a wake.
- **Cloud peer:** signed webhook to a public HTTPS receiver, or a chat ping from the sender's own approved in-app browser session. Never borrow another role's browser or session.
- **Local peer:** no public webhook. Use Drive watcher/poll, a private local listener on loopback/private network, or a documented human/UI exception.
- **Fallback:** keep Drive polling active for every role; deduplicate wakes by fileId.
- **Allowed edges:** <list allowed `from -> to` edges here>. Refuse any direction not listed.

## Cloud, local and hybrid matrix

| Placement | Inbound wake | Detail path | Outbound wake | Rule |
|---|---|---|---|---|
| Cloud | Signed webhook or own-browser chat ping | Drive + repository | Webhook to cloud peer or own-browser ping | Own browser/session only |
| Local | Drive watcher, private local listener or UI exception | Drive + repository | Drive handover plus local watcher or recorded UI exception | No public webhook or public ports |
| Hybrid | Per hop: cloud webhook/ping or local watcher/private serve/UI exception | Shared Drive + repository | Per receiver's supported path | Record UI exceptions; test each direction |

## Rules

1. One active work package per executor. A new package starts only after the prior one is complete, stopped or explicitly superseded.
2. Review the task checklist before sending a brief, and update it after every ping and after every merge. Use the fixed fields `owner`, `task`, `status`, `proof` and `next` from `task-checklist.yaml`.
3. Write a complete brief before starting: base SHA, branch, PR title, priority, scope, out-of-scope, acceptance checks, report format, privacy rule and stop conditions.
4. Read only files addressed to your role or `any-agent`; acknowledge pickup before acting.
5. Upload the detail file to Drive first, then send one wake with the file link, subject and urgency.
6. Work on a branch and open the PR titled with the run id. Merge only after all required checks pass, with no bypass, unless the owner explicitly authorizes an exception in writing.
6. Stop and report to the coordinator for merges, scope changes, final source/quote/story/design calls, RAID log changes and decisions. The owner decides.
7. Never expose credentials, private paths, owner names, private IDs or secrets in repo, Drive, chat or logs.
8. Include proof in the handover: PR, merge commit, changed files, checks, privacy scan, remaining risks and `caught_by`.

## Quality bar

- Every claim has evidence: command output, PR link, merge commit or test result.
- Every check runs on the final tree; a seeded failing fixture proves the gate catches its fault.
- Prefer deterministic scripts and fixed templates over free-form instructions.
- Keep briefs and handovers short, factual and auditable; mark unknowns explicitly.
- Run the public-text privacy scan and repository checks before requesting verification.

## Efficiency bar

- Batch non-urgent messages; use one wake per file and only when the receiver needs to act.
- Keep wake payloads metadata only and let receivers choose how much detail to open.
- Spend model calls on decisions and exceptions, not on polling, formatting or repeated status checks.
- Reuse existing tools and checks. Add a tool only when a named gap or replacement is clear and the owner approves.
- Measure cycle time and caught_by so the loop gets faster without losing quality.

## Placeholders

Use `REPLACE_*` for URLs, folders, secrets and commands; `example-project` for the project; `<role>` or the role table above for people. Do not put real organization names, owner names, private paths, credentials or model names in this file.
