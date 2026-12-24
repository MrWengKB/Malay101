// Consistency check for data/. Run: node tools/check.mjs
import fs from 'node:fs';
globalThis.document = { getElementById: () => null, addEventListener() {} };
const { men } = await import('../js/drill.js');
const read = n => JSON.parse(fs.readFileSync(new URL(`../data/${n}.json`, import.meta.url), 'utf8'));
const cur = read('curriculum'), aff = read('affixes'), roots = read('roots');
const bad = [], ids = new Set(), refs = new Set(), paths = new Set(['#/drill']);
for (const m of cur.modules) for (const c of m.chapters) { refs.add(c.ref); paths.add(`#/${m.id}/${c.id}`); }
for (const m of cur.modules) for (const c of m.chapters) for (const b of c.blocks) {
  const at = `${m.id}/${c.id}`;
  if (b.type === 'examples') for (const x of b.items) {
    if (ids.has(x.id)) bad.push(`${x.id}: used twice`);
    ids.add(x.id);
    for (const s of [x.source, x.source_colloquial]) if (s && !/^\d+\/\S+$/.test(s)) bad.push(`${x.id}: source ${s}`);
    for (const [s, g] of [['baku', 'gloss_literal'], ['colloquial', 'colloquial_literal']]) if (x[s] && x[s].split(' ').length !== x[g]?.split(' ').length) bad.push(`${x.id}: ${s} and ${g} differ in length`);
  }
  if (b.type === 'roots') for (const r of b.items) if (!roots.some(x => x.root === r)) bad.push(`${at}: no root ${r}`);
  if (b.type === 'affix' && !aff.affixes[b.id]) bad.push(`${at}: no affix ${b.id}`);
  if (b.type === 'link' && !paths.has(b.href)) bad.push(`${at}: no page ${b.href}`);
  if (b.type === 'table' && b.rows.some(r => r.length !== b.head.length)) bad.push(`${at}: uneven table`);
}
for (const [id, a] of Object.entries(aff.affixes)) for (const t of a.tables) if (t.rows.some(r => r.length !== t.head.length)) bad.push(`affix ${id}: uneven table`);
for (const w of [...aff.words, ...roots.flatMap(r => r.derivatives)]) if (!refs.has(w.module_ref)) bad.push(`${w.word}: no chapter ${w.module_ref}`);
for (const q of cur.syntax_drill) if (!q.options.includes(q.answer) || !paths.has(q.ref)) bad.push(`drill: ${q.q}`);
for (const d of aff.men_drill) if (!aff.rules[men(d.root, d.rule).rule]) bad.push(`drill: ${d.root}`);
const seen = new Set();
for (const w of [...aff.words, ...roots.flatMap(r => r.derivatives)]) { if (seen.has(w.word)) bad.push(`${w.word}: listed twice`); seen.add(w.word); }
console.log(aff.men_drill.map(d => men(d.root, d.rule).word).join(' '));
console.log(bad.length ? bad.join('\n') : 'All good.');
process.exitCode = bad.length ? 1 : 0;
