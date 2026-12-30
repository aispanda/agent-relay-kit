import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const watchdog = path.join(root, 'src', 'watchdog', 'check.py');

function runWatchdog(state, staleMinutes = 60) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'relay-watchdog-'));
  const statePath = path.join(directory, 'state.json');
  fs.writeFileSync(statePath, JSON.stringify(state));
  try {
    return spawnSync(
      'python3',
      [watchdog, '--state', statePath, '--stale-minutes', String(staleMinutes)],
      { encoding: 'utf8' },
    );
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
}

function minutesAgo(minutes) {
  return new Date(Date.now() - minutes * 60_000).toISOString().replace(/\.\d{3}Z$/, 'Z');
}

test('watchdog exits 0 for fresh pending work', () => {
  const result = runWatchdog({ latestHandoverAt: minutesAgo(5), pending: true });
  assert.equal(result.status, 0);
  assert.match(result.stdout, /pending=True/);
});

test('watchdog exits 1 for stale pending work', () => {
  const result = runWatchdog({ latestHandoverAt: minutesAgo(90), pending: true });
  assert.equal(result.status, 1);
  assert.match(result.stdout, /age_minutes=/);
});

test('watchdog exits 0 for stale but non-pending work', () => {
  const result = runWatchdog({ latestHandoverAt: minutesAgo(90), pending: false });
  assert.equal(result.status, 0);
  assert.match(result.stdout, /pending=False/);
});
