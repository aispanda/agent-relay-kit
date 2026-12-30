import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SALT = 'agent-relay-kit-public-scan-v1';
const BANNED_TOKEN_HASHES = new Set([
  '10bb5e7f122d2ba9d4bc4c7a58f6d89774e35ae5640996d140901cdb27f869a7',
  '123a8ff5175cf5896439c2abc0e71ded0a93bc14dc988b2e4903b5b7fe62cffd',
  '2636a6e84b6aed2a434382736d046ec7fe39b0ee5e388046a061894ce96710e1',
  '509e7dc494788765327c89a6c027ce5c49ef163f88921c4fd386a78a6d89747b',
  '5e5b7595a60429fa213d635fb7fd8d5f13c111c4a27929587154743321cc67ab',
  '8976e7b5048f42b84610ec417ef6862199e846733d3a0d0dde228f025bc2b03b',
  '9bb3b57839eb9c21531cad61938df958b891a7ad6fe1291b2c244f80e9cd867c',
  'bdad7950a980afdd6c324b7df3201eb16f2e6d464557975d8e58ee149cf38a87',
  'c1e416892fcd0ae703b8647bf29fb32d9a8dfa5b7dfa2c3452a46b1eb9e9dfdf',
]);
const BANNED_PHRASE_HASHES = new Set([
  'cd18994e3a6c1d3c59f5cc269aaab234f8fd2db3e31479078032c05db5698642',
]);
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

function tokenHash(token) {
  return crypto.createHash('sha256').update(`${SALT}:${token.toLowerCase()}`).digest('hex');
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
    const words = [...text.matchAll(/[A-Za-z0-9]+/g)].map((match) => match[0]);
    for (const word of words) {
      if (BANNED_TOKEN_HASHES.has(tokenHash(word))) {
        hits.push(`${relative}: banned token hash`);
      }
    }
    for (let index = 0; index + 1 < words.length; index += 1) {
      if (BANNED_PHRASE_HASHES.has(tokenHash(`${words[index]} ${words[index + 1]}`))) {
        hits.push(`${relative}: banned phrase hash`);
      }
    }
    for (const fragment of privatePathFragments) {
      if (text.includes(fragment)) hits.push(`${relative}: private path`);
    }
    if (emailPattern.test(text)) hits.push(`${relative}: email address`);
  }
  assert.deepEqual(hits, []);
});
