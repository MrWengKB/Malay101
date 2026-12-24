// Turns the JSON data into HTML. Inline markup used in the data:
//   *Malay*   [tag]   _foreign_   **strong**
export const DICT = 'https://mydict.mrwengkb.com/#';
export const db = {};
export const state = { colloquial: false, e: false, zh: true, literal: true };

export const strip = s => s.replace(/é/g, 'e').replace(/É/g, 'E');
export const key = s => strip(s).toLowerCase();
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const WORD = /[A-Za-zé]+(?:-[A-Za-zé]+)*/g;

export async function load() {
  const names = ['curriculum', 'affixes', 'roots', 'loanwords', 'taling'];
  const files = await Promise.all(names.map(async n => {
    const r = await fetch(`data/${n}.json`);
    if (!r.ok) throw new Error(`${n}.json: ${r.status}`);
    return r.json();
  }));
  names.forEach((n, i) => { db[n] = files[i]; });
  db.marked = new Map(db.taling.map(w => [strip(w), w]));
  db.words = new Map();                       // every derived word → its breakdown
  for (const w of db.affixes.words) db.words.set(w.word, w);
  for (const r of db.roots) for (const d of r.derivatives) db.words.set(d.word, { ...d, root: r.root, family: true });
  db.refs = new Map();                        // "M2-men" → link and title
  for (const m of db.curriculum.modules) for (const c of m.chapters) db.refs.set(c.ref, { href: `#/${m.id}/${c.id}`, title: `${m.code} ${c.title}` });
}

/** Shows é only while the helper is on. An é already typed in the data wins over the word list. */
export function mark(word) {
  if (!state.e) return strip(word);
  if (/é/i.test(word)) return word;
  return word.split('-').map(part => {
    const m = db.marked.get(part.toLowerCase());
    if (!m) return part;
    return part[0] === part[0].toUpperCase() ? m[0].toUpperCase() + m.slice(1) : m;
  }).join('-');
}

const token = w => {
  const k = key(w);
  return db.words.has(k) ? `<button type="button" class="w" data-word="${k}" aria-expanded="false" aria-haspopup="dialog">${mark(w)}</button>` : mark(w);
};
/** Malay text; derived words become tappable. */
export const malay = s => `<span lang="ms">${esc(s).replace(WORD, m => (m === 'amp' || m === 'quot' ? m : token(m)))}</span>`;
export const plainMalay = s => `<span lang="ms">${esc(s).replace(WORD, mark)}</span>`;

export function rich(s) {
  const kept = [], keep = h => `\u0001${kept.push(h) - 1}\u0002`;
  let t = String(s)
    .replace(/\*\*([^*]+)\*\*/g, (_, x) => keep(`<strong>${esc(x)}</strong>`))
    .replace(/\*([^*]+)\*/g, (_, x) => keep(malay(x)))
    .replace(/\[([^\]]+)\]/g, (_, x) => keep(`<span class="tag">${esc(x)}</span>`))
    .replace(/_([^_]+)_/g, (_, x) => keep(`<i>${esc(x)}</i>`));
  t = esc(t);
  return t.replace(/\u0001(\d+)\u0002/g, (_, i) => kept[i]);
}

export const tags = parts => parts.map(p => (/-|×/.test(p) ? `<span class="tag">${esc(p)}</span>` : plainMalay(p))).join(' + ');
export const zh = s => (state.zh && s ? ` <span class="zh" lang="zh-Hans">${esc(s)}</span>` : '');
export const dictLink = (w, text = 'MyDict') => `<a href="${DICT}${encodeURIComponent(w)}" target="_blank" rel="noopener">${text}</a>`;
/** The MyDict link of a word, or nothing for words MyDict lacks. */
const wordLink = w => (w.dict === false ? '' : dictLink(w.word));
export const refLink = ref => { const r = db.refs.get(ref); return r ? `<a href="${r.href}">${esc(r.title)}</a>` : ''; };

function table(t) {
  if (t.zh && !state.zh) return '';
  const drop = !state.zh && t.zhCol !== undefined ? t.zhCol : -1;
  const row = (cells, tag) => `<tr>${cells.map((c, i) => (i === drop ? '' : `<${tag}${tag === 'th' ? ' scope="col"' : ''}>${rich(c)}</${tag}>`)).join('')}</tr>`;
  return `<div class="scroll" tabindex="0" role="region" aria-label="${esc(t.caption || 'Table')}"><table>${t.caption ? `<caption>${rich(t.caption)}</caption>` : ''}<thead>${row(t.head, 'th')}</thead><tbody>${t.rows.map(r => row(r, 'td')).join('')}</tbody></table></div>`;
}
function callout(c) {
  if (c.zh && !state.zh) return '';
  return `<details class="call" open><summary><span class="code">${esc(c.lang)}</span> ${esc(c.title)}</summary><ul>${c.items.map(i => `<li>${rich(i)}</li>`).join('')}</ul></details>`;
}
/** Credit for a sentence taken from Tatoeba, given as "id/contributor". */
const credit = src => { const [id, who] = src.split('/'); return ` <a class="src" href="https://tatoeba.org/en/sentences/show/${id}" target="_blank" rel="noopener">Tatoeba · ${esc(who)}</a>`; };
export function example(x) {
  const spoken = state.colloquial && x.colloquial;
  const src = spoken ? x.source_colloquial : x.source;
  const text = spoken ? x.colloquial : x.baku, gloss = (spoken ? x.colloquial_literal : x.gloss_literal).split(' ');
  const cells = text.split(' ').map((w, i) => `<span class="cell">${malay(w)}${state.literal ? `<span class="lit">${esc(gloss[i] || '')}</span>` : ''}</span>`).join('');
  return `<li><div class="ms">${cells}</div><span class="en">${esc(x.gloss_en)}${zh(x.gloss_zh)}${src ? credit(src) : ''}</span></li>`;
}
function affix(id) {
  const a = db.affixes.affixes[id];
  return `<p><span class="tag">${esc(a.label)}</span> ${esc(a.name)}</p>${a.caveat ? `<p>${rich(a.caveat)}</p>` : ''}${a.tables.map(table).join('')}`
    + (a.notes ? `<ul class="notes">${a.notes.map(n => `<li>${rich(n)}</li>`).join('')}</ul>` : '') + (a.callout ? callout(a.callout) : '');
}
export const rootCards = list => `<ul class="root">${list.map(r => `<li><a href="#/roots/${r.root}"><b>${plainMalay(r.root)}</b> ${esc(r.gloss_en)}${zh(r.gloss_zh)}<br><span class="meta">${r.derivatives.slice(0, 4).map(d => mark(d.word)).join(', ')} …</span></a></li>`).join('')}</ul>`;

const block = {
  text: b => `<p>${rich(b.t)}</p>`,
  table, callout,
  examples: b => `<ul class="ex">${b.items.map(example).join('')}</ul>`,
  affix: b => affix(b.id),
  link: b => `<p><a href="${b.href}">${esc(b.t)}</a></p>`,
  roots: b => `<h3>Words that grow here</h3>${rootCards(b.items.map(id => db.roots.find(r => r.root === id)))}`,
};

export function homePage() {
  return `<h1>Malay for people who already know how languages work</h1>
<p class="lead">Learn the syntax first, then the affixes, and let the vocabulary branch off both. Tap any dotted word to take it apart.</p>
<ol class="list">${db.curriculum.modules.map(m => `<li><h2><a href="#/${m.id}"><span class="code">${m.code}</span> ${esc(m.title)}</a></h2><p class="lead" style="margin:.2rem 0 .6rem">${esc(m.lead)}</p><ul class="toc" style="margin:0">${m.chapters.map(c => `<li><a href="#/${m.id}/${c.id}">${esc(c.title)}</a></li>`).join('')}</ul></li>`).join('')}</ol>
<h2>Start from a word</h2>${rootCards(db.roots.slice(0, 12))}<p><a href="#/roots">All ${db.roots.length} root families</a></p>`;
}

const chapterBody = c => c.blocks.map(b => block[b.type](b)).join('');
export function modulePage(m) {
  return `<h1><span class="code">${m.code}</span> ${esc(m.title)}</h1><p class="lead">${esc(m.lead)}</p>
<ol class="list">${m.chapters.map(c => `<li><h2><a href="#/${m.id}/${c.id}">${esc(c.title)}</a></h2></li>`).join('')}</ol>`;
}
export function chapterPage(m, c) {
  const all = db.curriculum.modules.flatMap(x => x.chapters.map(y => [x, y])), at = all.findIndex(([, y]) => y === c);
  const step = (p, arrow) => (p ? `<a href="#/${p[0].id}/${p[1].id}">${arrow ? '' : '← '}${esc(p[1].title)}${arrow ? ' →' : ''}</a>` : '<span></span>');
  return `<ul class="toc" aria-label="Chapters">${m.chapters.map(x => `<li><a href="#/${m.id}/${x.id}"${x === c ? ' aria-current="page"' : ''}>${esc(x.title)}</a></li>`).join('')}</ul>
<h1>${esc(c.title)}</h1>${chapterBody(c)}<div class="pager">${step(all[at - 1], false)}${step(all[at + 1], true)}</div>`;
}

export const rootsPage = () => `<h1>Root families</h1><p class="lead">One root, a whole set of words. Every branch links back to the rule that made it.</p>${rootCards(db.roots)}`;
export function rootPage(r) {
  return `<ul class="toc" aria-label="Roots">${db.roots.map(x => `<li><a href="#/roots/${x.root}"${x === r ? ' aria-current="page"' : ''}>${plainMalay(x.root)}</a></li>`).join('')}</ul>
<h1>${plainMalay(r.root)}</h1><p class="lead">${esc(r.gloss_en)}${zh(r.gloss_zh)} · ${esc(r.etymology)} · ${dictLink(r.root)}</p>
<ul class="tree">${r.derivatives.map(d => `<li><span class="word">${plainMalay(d.word)}</span> ${esc(d.gloss_en)}${zh(d.gloss_zh)}<br><span class="meta">${tags(d.breakdown)} · <span class="code">${esc(d.pos)}</span>${d.register === 'neutral' ? '' : ` · ${esc(d.register)}`} · ${refLink(d.module_ref)}${d.dict === false ? '' : ` · ${dictLink(d.word)}`}</span></li>`).join('')}</ul>`;
}
export function loanPage() {
  return `<h1>Loanwords</h1><p class="lead">Words you can almost read already, by the language that brought them.</p>${db.loanwords.map(g => `<h2 id="${g.id}">${esc(g.title)}</h2><p>${rich(g.note)}</p>${g.patterns ? table(g.patterns) : ''}
<div class="scroll" tabindex="0" role="region" aria-label="${esc(g.title)}"><table><thead><tr><th scope="col">Malay</th><th scope="col">Meaning</th><th scope="col">Source</th></tr></thead><tbody>${g.words.map(w => `<tr><td>${w.dict === false ? plainMalay(w.word) : dictLink(w.word, plainMalay(w.word))}</td><td>${esc(w.gloss_en)}${zh(w.gloss_zh)}</td><td>${esc(w.source)}${w.note ? `<br><span class="meta">${rich(w.note)}</span>` : ''}</td></tr>`).join('')}</tbody></table></div>`).join('')}`;
}

export function creditsPage() {
  const link = (href, text) => `<a href="${href}" target="_blank" rel="noopener">${text}</a>`;
  return `<h1>Sources and credits</h1>
<h2>Example sentences</h2>
<p>Malay sentences marked “Tatoeba” come unchanged from ${link('https://tatoeba.org/', 'Tatoeba')}, under ${link('https://creativecommons.org/licenses/by/2.0/fr/deed.en', 'CC BY 2.0 FR')}. Each link names the contributor and opens the original sentence. Some English translations also follow Tatoeba, at times reworded.</p>
<p>All other sentences, the literal glosses and the Chinese translations were written for Malay101. Where only one side of a Baku / Colloquial pair is marked, the other side is an adaptation made for this site.</p>
<h2>Used for checking</h2>
<ul><li>${link('https://prpm.dbp.gov.my/', 'Kamus Dewan (PRPM)')} for spelling and the two sounds of <i>e</i></li>
<li>${link('https://kaikki.org/dictionary/Malay/', 'Wiktionary, extracted by Kaikki.org')} for word origins and pronunciation</li>
<li>${link('https://github.com/titoBouzout/Dictionaries', 'MIMOS Malay spell checker')} for derived forms</li></ul>`;
}

/* ---------- breakdown popover ---------- */

const pop = document.getElementById('pop');
let owner = null, pinned = false, timer = 0;

export function closePop() {
  clearTimeout(timer);
  if (owner) owner.setAttribute('aria-expanded', 'false');
  owner = null; pinned = false; pop.hidden = true;
}
function openPop(btn) {
  const d = db.words.get(btn.dataset.word);
  if (owner && owner !== btn) owner.setAttribute('aria-expanded', 'false');
  owner = btn;
  btn.setAttribute('aria-expanded', 'true');
  pop.innerHTML = `<p>${plainMalay(d.word)} → ${tags(d.breakdown)}</p><p>= ${esc(d.gloss_en)}${zh(d.gloss_zh)}</p>
<div class="links">${d.family ? `<a href="#/roots/${d.root}">Root: ${esc(d.root)}</a>` : `<span>Root: ${dictLink(d.root, esc(d.root))}</span>`}${refLink(d.module_ref)}${wordLink(d)}</div>`;
  pop.hidden = false;
  const r = btn.getClientRects()[0], wide = document.documentElement.clientWidth;
  pop.style.left = '0px';
  pop.style.left = `${Math.max(12, Math.min(r.left, wide - pop.offsetWidth - 12)) + scrollX}px`;
  pop.style.top = `${r.bottom + scrollY + 6}px`;
}
document.addEventListener('click', ev => {
  const b = ev.target.closest('.w');
  if (b) { if (owner === b && pinned) closePop(); else { openPop(b); pinned = true; } }
  else if (!pop.contains(ev.target)) closePop();
});
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && owner) { const b = owner; closePop(); b.focus(); } });
document.addEventListener('pointerover', ev => {
  if (ev.pointerType !== 'mouse' || pinned) return;
  clearTimeout(timer);
  const b = ev.target.closest('.w');
  if (b) timer = setTimeout(() => openPop(b), 180);
  else if (!pop.contains(ev.target) && owner) timer = setTimeout(closePop, 250);
});
