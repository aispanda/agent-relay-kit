import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function listFiles() {
  try {
    return execFileSync('git', ['-C', root, 'ls-files', '-z'], { encoding: 'utf8' })
      .split('\0')
      .filter(Boolean);
  } catch {
    const files = [];
    const walk = (directory) => {
      for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
        if (['.git', 'node_modules'].includes(entry.name)) continue;
        const full = path.join(directory, entry.name);
        if (entry.isDirectory()) walk(full);
        else files.push(path.relative(root, full));
      }
    };
    walk(root);
    return files;
  }
}

const bannedTerms = [
  'Raj' + 'eev',
  'Kas' + 'at',
  'cl' + 'aude',
  'open' + 'code',
  'deep' + 'seek',
  'as' + 'tra',
  'open' + 'claw',
  'med' + 'tronic',
  'mini' + 'med',
  'ABC' + ' Med',
];
const privatePathFragments = ['/Us' + 'ers/', '/priv' + 'ate/var/', '/ho' + 'me/'];
const emailPattern = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/;

test('public text contains no owner name, banned model name, private path or email', () => {
  const hits = [];
  for (const relative of listFiles()) {
    const full = path.join(root, relative);
    let text;
    try {
      text = fs.readFileSync(full, 'utf8');
    } catch {
      continue;
    }
    const lower = text.toLowerCase();
    for (const term of bannedTerms) {
      if (lower.includes(term.toLowerCase())) hits.push(`${relative}: banned term`);
    }
    for (const fragment of privatePathFragments) {
      if (text.includes(fragment)) hits.push(`${relative}: private path`);
    }
    if (emailPattern.test(text)) hits.push(`${relative}: email address`);
  }
  assert.deepEqual(hits, []);
});
