#!/usr/bin/env node
// Check data/bank.json and rewrite BANK.md and data/bank.csv from it.
//   node scripts/build.mjs           check and write
//   node scripts/build.mjs --check   check only
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const { entries } = JSON.parse(readFileSync(join(root, 'data/bank.json'), 'utf8'));
const TIERS = ['pick', 'hook', 'line', 'spent', 'avoid'];
const SOURCES = ['wiktionary', 'wiktionary-descendants', 'wikipedia', 'parts', 'partial', 'unverified'];
const ascii = s => /^[\x00-\x7F]*$/.test(s || ''); // eslint-disable-line no-control-regex
const key = s => (s || '').toLowerCase().replace(/[^a-z]/g, '');

const problems = [];
const bad = (e, m) => problems.push(`${e.id || e.latin}: ${m}`);
const ids = new Set(), bns = new Set(), titles = new Set();
for (const e of entries) {
  for (const f of ['id', 'kind', 'bn', 'latin', 'meaning', 'theme', 'tier', 'status', 'origin', 'source']) if (!e[f]) bad(e, `missing ${f}`);
  if (ids.has(e.id)) bad(e, 'duplicate id'); ids.add(e.id);
  if (bns.has(e.bn)) bad(e, `duplicate Bangla ${e.bn}`); bns.add(e.bn);
  if (e.bn !== e.bn.normalize('NFC')) bad(e, 'Bangla is not NFC');
  if (!/[ঀ-৿]/.test(e.bn)) bad(e, 'no Bangla script');
  if (!TIERS.includes(e.tier)) bad(e, `unknown tier ${e.tier}`);
  if (!SOURCES.includes(e.source.type)) bad(e, `unknown source ${e.source.type}`);
  if (e.source.type !== 'unverified' && !e.source.url) bad(e, 'source has no link');
  for (const f of ['latin', 'sing', 'title', 'line']) if (!ascii(e[f])) bad(e, `${f} must be plain ASCII for Suno`);
  if (e.tier === 'pick') for (const f of ['sing', 'syllables', 'title', 'line']) if (!e[f]) bad(e, `pick needs ${f}`);
  if (e.tier === 'hook') for (const f of ['sing', 'syllables']) if (!e[f]) bad(e, `hook needs ${f}`);
  if (e.line && !key(e.line).includes(key(e.latin))) bad(e, 'the example line does not use the hook');
  if (e.title) { if (titles.has(key(e.title))) bad(e, `duplicate title ${e.title}`); titles.add(key(e.title)); }
}
const count = t => entries.filter(e => e.tier === t).length;
console.log(`${entries.length} entries: ${TIERS.map(t => `${count(t)} ${t}`).join(', ')}.`);
console.log(`${entries.filter(e => e.source.type === 'unverified').length} have no source for their origin.`);
if (problems.length) { console.log(problems.map(p => `ERROR  ${p}`).join('\n')); process.exit(1); }
console.log('No problems found.');
if (process.argv.includes('--check')) process.exit(0);

// CSV
const cols = [['id'], ['kind'], ['bangla', e => e.bn], ['latin'], ['sing'], ['syllables'], ['meaning'], ['literal'], ['theme'], ['tier'], ['status'], ['twin'], ['near_spent'], ['title'], ['line'], ['note'], ['caution'], ['register'],
  ['origin_root', e => e.origin.root], ['origin_form', e => e.origin.form], ['origin_route', e => e.origin.route], ['languages', e => (e.origin.languages || []).join('; ')], ['source_type', e => e.source.type], ['source_url', e => e.source.url], ['usage_source']];
const q = v => { const s = String(v ?? ''); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
writeFileSync(join(root, 'data/bank.csv'), '﻿' + [cols.map(c => c[0]).join(','), ...entries.map(e => cols.map(([k, f]) => q(f ? f(e) : e[k])).join(','))].join('\n') + '\n');

// BANK.md
const cell = s => String(s ?? '').replace(/\|/g, '/');
const origin = e => {
  const o = e.origin, label = cell(`${o.root} ${o.form || ''}`.trim()).replace(/[[\]]/g, '');
  const r = !o.route || o.route === 'direct' || o.route.startsWith(o.root) ? '' : `, ${cell(o.route)}`;
  const s = e.source;
  return s.type === 'unverified' ? `${label}${r} (unverified)` : `[${label}](${s.url})${r}${s.type === 'partial' ? ` (${s.missing.join(', ')} unverified)` : ''}`;
};
const titled = e => `${e.title} (${e.latin.replace(/(^|\s)[a-z]/g, c => c.toUpperCase())})`;
const watch = e => cell([e.near_spent && `Near a spent meaning: ${e.near_spent}.`, e.note, e.caution].filter(Boolean).join(' '));
const table = (head, rows) => [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows.map(r => `| ${r.join(' | ')} |`), ''];
const of = (t, k) => entries.filter(e => e.tier === t && (!k || e.kind === k));
const themes = list => [...new Set(list.map(e => e.theme))];
const L = [];
L.push('# The bank', '', 'Built from `data/bank.json` by `node scripts/build.mjs`. Edit the data, not this file.', '',
  `${entries.length} entries: ${entries.filter(e => e.kind === 'word').length} words and ${entries.filter(e => e.kind === 'phrase').length} phrases.`, '',
  '- [Picks](#picks): strongest unused hooks, each with a title and a line', '- [Hooks with a catch](#hooks-with-a-catch): usable, but read the notes first',
  '- [Words for inside a line](#words-for-inside-a-line)', '- [Phrases for inside a line](#phrases-for-inside-a-line)', '- [Already spent](#already-spent)', '- [Do not chant](#do-not-chant)', '',
  'The origin links to the page that supports it. "Sing it as" is the spelling for the lyric box; none of these spellings has been tried in Suno yet.', '');
const pickRow = e => [e.latin, e.bn, e.sing, e.syllables, cell(e.meaning), titled(e), cell(e.line), origin(e), watch(e)];
const pickHead = ['Hook', 'Bangla', 'Sing it as', 'Syllables', 'Means', 'Title', 'Line', 'Origin', 'Notes'];
L.push('## Picks', '', '### Words', '', ...table(pickHead, of('pick', 'word').map(pickRow)), '### Phrases', '', ...table(pickHead, of('pick', 'phrase').map(pickRow)));
const hookRow = e => [e.latin, e.bn, e.sing, e.syllables, cell(e.meaning), cell(e.title), origin(e), watch(e)];
const hookHead = ['Hook', 'Bangla', 'Sing it as', 'Syllables', 'Means', 'English title', 'Origin', 'Notes'];
L.push('## Hooks with a catch', '', '### Words', '', ...table(hookHead, of('hook', 'word').map(hookRow)), '### Phrases', '', ...table(hookHead, of('hook', 'phrase').map(hookRow)));
const lineRow = e => [e.latin, e.bn, cell(e.meaning), origin(e), watch(e)];
const lineHead = ['Word', 'Bangla', 'Means', 'Origin', 'Notes'];
L.push('## Words for inside a line', '');
for (const t of themes(of('line', 'word'))) L.push(`### ${t}`, '', ...table(lineHead, of('line', 'word').filter(e => e.theme === t).map(lineRow)));
L.push('## Phrases for inside a line', '', ...table(['Phrase', 'Bangla', 'Word for word', 'Means', 'Origin of the borrowed part', 'Notes'], of('line', 'phrase').map(e => [e.latin, e.bn, cell(e.literal), cell(e.meaning), origin(e), watch(e)])));
L.push('## Already spent', '', 'The same word, in its Hindi or Bangla form, is on an earlier album or was turned down. The skill\'s checker compares spellings, so it will not catch "Nesha" as a repeat of "Nasha".', '',
  ...table(['Word', 'Bangla', 'Means', 'Status', 'Same word as', 'Origin'], of('spent').map(e => [e.latin, e.bn, cell(e.meaning), e.status, cell(e.twin), origin(e)])));
L.push('## Do not chant', '', 'Real borrowed words that carry violence, politics, religion, a slur or a bad English reading. They are listed so nobody proposes them by accident.', '', ...table(lineHead, of('avoid').map(lineRow)));
writeFileSync(join(root, 'BANK.md'), L.join('\n').replace(/\n+$/, '\n'));
console.log('Wrote BANK.md and data/bank.csv.');
