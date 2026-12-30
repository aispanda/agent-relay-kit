import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relative) => fs.readFileSync(path.join(root, relative), 'utf8');

test('role rules encode the six accepted alignment edits', () => {
  const rules = read('docs/role-rules.md');
  assert.match(rules, /Merge only if every required check is green and `brief\.merge` is `yes`/);
  assert.match(rules, /Force push, history rewrite, bypass, or merge with any non-green check requires `brief\.owner_words` quoted/);
  assert.match(rules, /A setup commit listed in `brief\.edits`/);
  assert.match(rules, /valid code containing `<` is allowed in `edits` and `gates`/);
  assert.match(rules, /Direct exchange with the executor is allowed only for handoff drafts, second opinions when stuck, and PR diff review findings/);
  assert.match(rules, /provider\/model/);
  assert.match(rules, /A hold in chat or in a Drive file takes effect immediately/);
  assert.match(rules, /Every result handover uses this combined header/);
  assert.match(rules, /Label every test result mock, scratch, dry run or live/);
  assert.doesNotMatch(rules, /Who merges after green checks/);
  assert.doesNotMatch(rules, /Whether parallel and executor may exchange directly/);
});

test('combined handover template and retro file are published', () => {
  const handover = read('templates/handover.md');
  for (const field of ['From:', 'To:', 'Subject:', 'Repo SHAs:', 'Source brief:', 'Urgency:', 'PR:', 'Merge commit:', 'Base:', 'Deleted:', 'Changed:', 'Checks:', 'Privacy scan:', 'Remaining risks:', 'Next owner:', 'caught_by:']) {
    assert.ok(handover.includes(field), `handover missing ${field}`);
  }
  const retro = read('docs/role-rules-retro.md');
  assert.match(retro, /shallow clone produced 18 false status-cycle errors/);
  assert.match(retro, /Read columns by name/);
  assert.match(retro, /What works and stays/);
});

test('brief template carries the accepted required new-schema fields', () => {
  const brief = read('templates/brief.yaml');
  for (const field of ['run', 'base', 'branch', 'pr_title', 'priority', 'scope', 'out_of_scope', 'owner_words', 'edits', 'order', 'run_on', 'skills', 'merge', 'gates', 'acceptance', 'report', 'privacy', 'stop_and_report_if', 'decisions']) {
    assert.match(brief, new RegExp(`^${field}:`, 'm'), `missing top-level field ${field}`);
  }
  for (const key of ['ide', 'thread', 'model', 'reasoning']) {
    assert.match(brief, new RegExp(`^\\s+${key}:`, 'm'), `missing run_on.${key}`);
  }
  assert.match(brief, /^\s*-\s*name:/m, 'missing skill.name');
  for (const key of ['source', 'version']) {
    assert.match(brief, new RegExp(`^\\s+${key}:`, 'm'), `missing skill.${key}`);
  }
  assert.match(brief, /^merge: no$/m);
  assert.match(brief, /model: REPLACE_PROVIDER\/REPLACE_MODEL/);
  assert.match(brief, /Literal "<" is allowed inside code in edits and gates/);
});

test('GATES template uses executable commands and resolves play tests', () => {
  const gates = read('templates/GATES.md');
  assert.match(gates, /REPLACE_ID_AND_CSV_STRICT_COMMAND/);
  assert.match(gates, /REPLACE_BROWSER_PLAY_COMMAND/);
  assert.match(gates, /Fold any Storybook or component play assertions into this single executable command, or add a separate executable command `REPLACE_STORYBOOK_PLAY_COMMAND`/);
  assert.match(gates, /Never list `Storybook play tests` as a prose-only gate/);
  assert.match(gates, /REPLACE_PRIVACY_SCAN_COMMAND/);
  assert.match(gates, /REPLACE_NEGATIVE_FIXTURE_COMMAND/);
  assert.match(gates, /exit 0 on pass and nonzero on failure/);
});

test('published role-rules page is self-contained and readable', () => {
  const html = read('index.html');
  assert.match(html, /<style>/);
  assert.doesNotMatch(html, /<script\b/i);
  assert.doesNotMatch(html, /<link[^>]+stylesheet/i);
  for (const section of ['shared-rules', 'owner', 'coordinator', 'reviewer', 'executor', 'parallel', 'combined-handover-header', 'retro-and-repo-gates']) {
    assert.match(html, new RegExp(`<h2 id="${section}">`), `missing section ${section}`);
  }
  assert.match(html, /brief\.merge/);
  assert.match(html, /valid code containing <code>&lt;<\/code> is allowed/);
  assert.match(html, /templates\/GATES\.md/);
  assert.match(html, /docs\/role-rules-retro\.md/);
  assert.doesNotMatch(html, /href="role-rules-retro\.md"/);
  assert.match(html, /<pre tabindex="0">/);
});
