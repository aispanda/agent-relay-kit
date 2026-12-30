#!/usr/bin/env python3
"""Script-first watchdog placeholder: print latest metadata and exit 1 when stale.
Wire list_latest() to your Drive client. No model call happens here."""
import argparse, datetime as dt, sys
p = argparse.ArgumentParser(); p.add_argument('--stale-minutes', type=int, default=60); a = p.parse_args()
print('Implement list_latest() for your Drive client; compare newest handover time to now.')
print(f'Stale threshold: {a.stale_minutes} minutes')
sys.exit(0)
