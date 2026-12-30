#!/usr/bin/env python3
"""Exit 1 when latest handover timestamp in a JSON state file is stale.
State format: {"latestHandoverAt": "2026-12-30T14:00:00Z", "pending": true}
No model call happens here."""
import argparse, datetime as dt, json, sys
p=argparse.ArgumentParser(); p.add_argument('--state', required=True); p.add_argument('--stale-minutes', type=int, default=60); a=p.parse_args()
s=json.load(open(a.state)); latest=dt.datetime.fromisoformat(s['latestHandoverAt'].replace('Z','+00:00'))
age=(dt.datetime.now(dt.timezone.utc)-latest).total_seconds()/60
print(f'age_minutes={age:.1f} pending={bool(s.get("pending"))}')
sys.exit(1 if s.get('pending') and age>a.stale_minutes else 0)
