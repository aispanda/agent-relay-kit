# Operations
## Watchdog
Run a script check first: latest inbox and handover names/times. Wake a model only when work is stale beyond the threshold and a blocker exists. Remind owner only for owner decisions.

## Failure handling
Retry webhook delivery with backoff. Keep polling fallback. Deduplicate by fileId. Stop after two failures on the same gate error and report.

## Metrics
Pickup latency, acknowledgement latency, run duration, gate failures, caught_by, owner interruptions, model cost per completed run.
