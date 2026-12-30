import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { BANNED_HASHES, PRIVACY_SALT, privacyHash, scanText } from './lib/privacy-scanner.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const privatePathFragments = ['/Us' + 'ers/', '/priv' + 'ate/var/', '/ho' + 'me/'];
const emailPattern = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/;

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

test('public text contains no hidden owner, project, legacy or banned names, private path or email', () => {
  const hits = [];
  for (const relative of listFiles()) {
    const full = path.join(root, relative);
    let text;
    try {
      text = fs.readFileSync(full, 'utf8');
    } catch {
      continue;
    }
    const tokenHits = scanText(text);
    if (tokenHits.length) hits.push(`${relative}: ${tokenHits.length} banned substring hash match(es)`);
    for (const fragment of privatePathFragments) {
      if (text.includes(fragment)) hits.push(`${relative}: private path`);
    }
    if (emailPattern.test(text)) hits.push(`${relative}: email address`);
  }
  assert.deepEqual(hits, []);
});

test('seeded camelCase, digit-wrapped and concatenated fixtures fail substring hashed scan', () => {
  const syntheticToken = 'canarytoken';
  const syntheticHashes = new Set([privacyHash(syntheticToken, PRIVACY_SALT)]);
  const lengths = [syntheticToken.length];
  for (const fixture of ['camel-case.txt', 'digits.txt', 'concatenated.txt']) {
    const full = path.join(root, 'tests', 'fixtures', 'privacy', fixture);
    const text = fs.readFileSync(full, 'utf8');
    const hits = scanText(text, syntheticHashes, lengths, PRIVACY_SALT);
    assert.ok(hits.length > 0, `expected ${fixture} to fail substring scan`);
  }
  assert.ok(BANNED_HASHES.size >= 10);
});
