# Multiple projects and machines
Each project has its own config, inbox, handover, roles and allowed edges.
Each machine has a profile naming available adapters, bind address, workspace root and secret source.
Adapters are interchangeable: webhook, Drive polling, local API, headless CLI or chat only.
No adapter assumes one operating system, one model, one repository or one cloud account.
Local services bind to loopback or a private network. Secrets stay in environment, keychain or secret manager.
A project can move machines by copying config and templates, then pointing adapters at the new machine profile.

Apps Script router serves public HTTPS receivers only. Local loopback or private network agents use Drive polling or a private local trigger, not Apps Script.
