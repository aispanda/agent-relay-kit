import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const checklistPath = path.join(root, 'templates', 'task-checklist.yaml');

test('task checklist template has fixed fields in order and placeholders only', () => {
  const text = fs.readFileSync(checklistPath, 'utf8');
  const fields = text
    .split('\n')
    .map((line) => line.match(/^([a-z]+):/))
    .filter(Boolean)
    .map((match) => match[1]);
  assert.deepEqual(fields, ['owner', 'task', 'status', 'proof', 'next']);
  assert.match(text, /REPLACE_OWNER|<task id and short subject>/);
  assert.match(text, /<pending\|in_progress\|blocked\|done\|stopped>/);
  assert.match(text, /<next owner and next action>/);
  assert.match(text, /parallel review\/build/i);
  assert.doesNotMatch(text, /https?:\/\//);
});
