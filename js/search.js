import { db, esc, key, strip, plainMalay, zh, rich, tags, dictLink } from './renderer.js';

let index = null;
const bare = s => strip(String(s)).replace(/\*\*|[*[\]_]/g, '');

/** One flat list: roots, derived words, loanwords, chapters and their rules and examples. */
function build() {
  const seen = new Set();
  index = [];
  const put = e => { e.k = key(e.word || e.title); e.text = key([e.word, e.title, e.en, e.zh, e.more].filter(Boolean).map(bare).join(' ')); index.push(e); };
  for (const r of db.roots) { seen.add(r.root); put({ type: 'Root', word: r.root, en: r.gloss_en, zh: r.gloss_zh, href: `#/roots/${r.root}` }); }
  for (const d of db.words.values()) {
    seen.add(d.word);
    put({ type: 'Word', word: d.word, en: d.gloss_en, zh: d.gloss_zh, parts: d.breakdown, href: d.family ? `#/roots/${d.root}` : db.refs.get(d.module_ref).href });
  }
  for (const g of db.loanwords) for (const w of g.words) if (!seen.has(w.word)) put({ type: 'Loanword', word: w.word, en: w.gloss_en, zh: w.gloss_zh, more: w.source, href: '#/loanwords' });
  for (const g of db.loanwords) g.patterns?.rows.forEach(r => put({ type: 'Rule', title: r.join(' · '), from: 'Loanwords', href: '#/loanwords' }));
  for (const m of db.curriculum.modules) for (const c of m.chapters) {
    const href = `#/${m.id}/${c.id}`;
    put({ type: 'Chapter', title: c.title, en: m.title, href });
    const table = t => t.rows.forEach(r => put({ type: 'Rule', title: r.filter(Boolean).join(' · '), more: t.head.join(' '), from: c.title, href }));
    for (const b of c.blocks) {
      if (b.type === 'table') table(b);
      else if (b.type === 'text') put({ type: 'Rule', title: b.t, from: c.title, href });
      else if (b.type === 'examples') b.items.forEach(x => put({ type: 'Example', title: `*${x.baku}*`, en: x.gloss_en, zh: x.gloss_zh, more: x.colloquial, from: c.title, href }));
      else if (b.type === 'affix') { const a = db.affixes.affixes[b.id]; if (a.caveat) put({ type: 'Rule', title: a.caveat, from: c.title, href }); a.tables.forEach(table); (a.notes || []).forEach(n => put({ type: 'Rule', title: n, from: c.title, href })); }
    }
  }
}

function score(e, q) {
  if (e.word) {
    if (e.k === q) return 100;
    if (e.k.startsWith(q)) return 80;
  }
  const at = e.text.indexOf(q);
  if (at < 0) return 0;
  const whole = at === 0 || !/[a-z]/.test(e.text[at - 1]);
  return (e.word ? 50 : e.type === 'Chapter' ? 45 : 20) + (whole ? 15 : 0);
}

export function searchPage(typed) {
  if (!index) build();
  const q = key(typed.trim()).replace(/\s+/g, ' ');
  const hits = index.map(e => [score(e, q), e]).filter(([s]) => s).sort((a, b) => b[0] - a[0]).slice(0, 40);
  const line = e => `<li>${e.word ? `<a href="${e.href}">${plainMalay(e.word)}</a> ${esc(e.en)}${zh(e.zh)}` : `${rich(e.title)}${e.en ? ` <span class="muted">${esc(e.en)}</span>` : ''}${zh(e.zh)}`}
<br><span class="meta"><span class="code">${e.type}</span>${e.parts ? ` · ${tags(e.parts)}` : ''}${e.word ? '' : ` · <a href="${e.href}">${esc(e.from || 'Open')}</a>`}</span></li>`;
  return `<h1>Results for “${esc(typed.trim())}”</h1>${hits.length ? `<ul class="list">${hits.map(([, e]) => line(e)).join('')}</ul>` : '<p>Nothing here yet.</p>'}
<p>${dictLink(typed.trim(), `Look up “${esc(typed.trim())}” in MyDict`)}</p>`;
}
