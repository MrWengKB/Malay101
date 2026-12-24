import { db, esc, key, rich, plainMalay, zh } from './renderer.js';

const VOWEL = /^[aeiou]/;

/** meN- + root. Returns the word, the rule that applied and the letters it depends on. */
export function men(root, forced) {
  const out = (nasal, rule, drop = 0) => ({ word: nasal + root.slice(drop), nasal, rule });
  if (forced === 'mono') return out('menge', 'mono');
  const plain = /^(?:[bfv])/.test(root) ? ['mem', 'bfv'] : /^(?:[dcjz]|sy)/.test(root) ? ['men', 'dcj'] : /^(?:kh|[gh])/.test(root) || VOWEL.test(root) ? ['meng', 'vgh'] : /^[lmnrwy]/.test(root) ? ['me', 'liquid'] : null;
  if (plain) return out(...plain);
  const [nasal, rule] = { p: ['mem', 'p'], t: ['men', 't'], k: ['meng', 'k'], s: ['meny', 's'] }[root[0]];
  if (forced === 'cluster' || forced === 'keep') return out(root[0] === 's' ? 'men' : nasal, forced);
  return out(nasal, rule, 1);
}

/** Names the mistake in a wrong answer. */
export function diagnose(root, typed, forced) {
  const right = men(root, forced), start = root[0];
  if (!typed.startsWith('me')) return 'The form starts with [me-].';
  if (typed === root || typed === 'me' + root) return right.nasal === 'me' ? '' : 'A nasal is missing between [me-] and the root.';
  const kept = typed.endsWith(root), dropped = !kept && typed.endsWith(root.slice(1));
  if (['p', 't', 'k', 's'].includes(right.rule) && kept) return `The nasal replaces the ${start}, so the ${start} has to go.`;
  if (!['p', 't', 'k', 's', 'cluster', 'keep'].includes(right.rule) && dropped) return `The ${start} stays. Only p, t, k and s drop.`;
  if (right.rule === 'cluster' && dropped) return `The ${start} stays, because this loanword starts with a consonant cluster.`;
  if (right.rule === 'keep' && dropped) return `The ${start} stays. This root is an exception.`;
  if (right.rule === 'mono') return 'This root has one syllable, so it needs the longer prefix [menge-].';
  if (kept || dropped) return `The nasal is wrong. Here the prefix is [${right.nasal}-].`;
  return 'Check the spelling of the root.';
}

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const decks = {};
const next = (name, list) => { if (!decks[name]?.length) decks[name] = shuffle(list); return decks[name].pop(); };
const now = { men: null, syntax: null };

export function drillPage(kind) {
  const tab = (id, text) => `<li><a href="#/drill${id === 'men' ? '' : '/' + id}"${id === kind ? ' aria-current="page"' : ''}>${text}</a></li>`;
  return `<ul class="toc" aria-label="Drills">${tab('men', 'meN- builder')}${tab('syntax', 'Syntax')}</ul>
<h1>${kind === 'men' ? 'meN- builder' : 'Syntax drill'}</h1><p class="lead">${kind === 'men' ? 'Type the active form of the root. The feedback names the sound rule.' : 'Pick the form that fits.'}</p><div id="card"></div>`;
}

export function mountDrill(kind, focus = true) {
  const card = document.getElementById('card');
  card.className = 'card';
  (kind === 'men' ? menCard : syntaxCard)(card, focus);
}

function menCard(card, focus) {
  const s = now.men ||= { item: next('men', db.affixes.men_drill), typed: '', done: null };
  const { root, en, rule } = s.item, right = men(root, rule);
  card.innerHTML = `<p class="big"><span class="tag">meN-</span> + ${plainMalay(root)}</p><p class="muted">${esc(en)}${zh(s.item.zh)}</p>
<form><input aria-label="meN- form of ${esc(root)}" value="${esc(s.typed)}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"${s.done === 'end' ? ' readonly' : ''}>
<button class="btn">${s.done === 'end' ? 'Next root' : 'Check'}</button>${s.done === 'end' ? '' : '<button type="button" class="btn plain" data-show>Show answer</button>'}</form><div class="fb" aria-live="polite"${s.done ? '' : ' hidden'}>${s.fb || ''}</div>`;
  const input = card.querySelector('input'), again = () => menCard(card, true);
  const answer = `<p>${plainMalay(right.word)} = <span class="tag">${right.nasal}-</span> + ${plainMalay(root)}</p><p>${esc(db.affixes.rules[right.rule])}</p><p><a href="#/m2/men">See the full table</a></p>`;
  card.querySelector('form').addEventListener('submit', ev => {
    ev.preventDefault();
    if (s.done === 'end') { now.men = null; return again(); }
    s.typed = key(input.value.trim());
    if (!s.typed) return input.focus();
    if (s.typed === right.word) { s.done = 'end'; s.fb = `<p class="ok"><strong>Correct.</strong></p>${answer}`; }
    else { s.done = 'try'; s.fb = `<p class="no"><strong>Not yet.</strong></p><p>${rich(diagnose(root, s.typed, rule) || 'Check the spelling.')}</p>`; }
    again();
  });
  card.querySelector('[data-show]')?.addEventListener('click', () => { s.done = 'end'; s.fb = answer; again(); });
  if (focus) { if (s.done === 'end') card.querySelector('.btn').focus(); else { input.focus(); input.select(); } }
}

function syntaxCard(card, focus) {
  const s = now.syntax ||= (item => ({ item, options: shuffle(item.options), pick: null }))(next('syntax', db.curriculum.syntax_drill));
  const { item, pick } = s, quote = /^“/.test(item.q);
  card.innerHTML = `<p class="big">${quote ? esc(item.q) : plainMalay(item.q)}</p><p class="muted">${esc(item.en)}</p>
<div class="opts">${s.options.map(o => `<button type="button" class="btn plain" data-o="${esc(o)}"${pick ? ' disabled' : ''}${pick && o === item.answer ? ' data-state="right"' : pick === o ? ' data-state="wrong"' : ''}>${plainMalay(o)}</button>`).join('')}</div>
<div class="fb" aria-live="polite"${pick ? '' : ' hidden'}>${pick ? `<p class="${pick === item.answer ? 'ok' : 'no'}"><strong>${pick === item.answer ? 'Correct.' : 'Not quite.'}</strong></p><p>${rich(item.why)} <a href="${item.ref}">See the rule</a></p><button type="button" class="btn" data-next>Next question</button>` : ''}</div>`;
  card.querySelectorAll('[data-o]').forEach(b => b.addEventListener('click', () => { s.pick = b.dataset.o; syntaxCard(card, true); }));
  const n = card.querySelector('[data-next]');
  n?.addEventListener('click', () => { now.syntax = null; syntaxCard(card, true); });
  if (focus) (n || card.querySelector('[data-o]')).focus();
}
