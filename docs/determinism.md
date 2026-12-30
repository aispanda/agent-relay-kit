# Deterministic rules
- Same config, message metadata and repository base produce the same route and prompt template.
- Filenames follow one regex. Roles and allowed edges come from config.
- Payloads carry metadata only. Prompts are built from fixed templates, never caller free text.
- Briefs name base commit, exact edits, order, gates and stop conditions.
- Acknowledgement proves pickup. Repository state proves completion.
- Deduplicate by fileId. Retry delivery with bounded backoff. Stop after two same gate failures.
- Generated state files are produced by scripts, never edited by hand.
- Project specifics live in project config and templates, not adapter code.
