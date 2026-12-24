import * as R from './renderer.js';
import { drillPage, mountDrill } from './drill.js';
import { searchPage } from './search.js';

const { state, db } = R;
const main = document.getElementById('main'), nav = document.getElementById('nav'), search = document.getElementById('search');
const SAVED = 'malay101';

try { const s = JSON.parse(localStorage.getItem(SAVED)); for (const k in state) if (typeof s?.[k] === 'boolean') state[k] = s[k]; } catch { /* first visit or storage blocked */ }

/** [html, title, after] for the current address */
function page(path) {
  const typed = search.value;
  if (typed.trim()) return [searchPage(typed), 'Search'];
  const [a, b] = path;
  if (!a) return [R.homePage(), ''];
  if (a === 'roots') {
    const r = db.roots.find(x => x.root === b);
    if (r) return [R.rootPage(r), r.root];
    if (!b) return [R.rootsPage(), 'Roots'];
  }
  if (a === 'loanwords') return [R.loanPage(), 'Loanwords'];
  if (a === 'credits') return [R.creditsPage(), 'Sources and credits'];
  if (a === 'drill' && (!b || b === 'syntax')) { const kind = b || 'men'; return [drillPage(kind), 'Drill', focus => mountDrill(kind, focus)]; }
  const m = db.curriculum.modules.find(x => x.id === a), c = m?.chapters.find(x => x.id === b);
  if (c) return [R.chapterPage(m, c), c.title];
  if (m && !b) return [R.modulePage(m), m.title];
  return ['<h1>Page not found</h1><p><a href="#/">Go to the start page</a></p>', 'Not found'];
}

function render(moved) {
  R.closePop();
  let path;
  try { path = decodeURIComponent(location.hash.replace(/^#\/?/, '')).split('/').filter(Boolean); } catch { path = ['?']; }
  const [html, title, after] = page(path);
  main.innerHTML = html;
  document.title = title ? `${title} · Malay101` : 'Malay101';
  for (const l of nav.children) {
    if (!search.value.trim() && l.getAttribute('href') === `#/${path[0]}`) l.setAttribute('aria-current', 'page'); else l.removeAttribute('aria-current');
  }
  after?.(moved && matchMedia('(pointer: fine)').matches);
  if (moved) scrollTo(0, 0);
}

function showToggles() {
  for (const b of document.querySelectorAll('[data-toggle]')) b.setAttribute('aria-pressed', String(state[b.dataset.toggle]));
}
document.querySelector('.toggles').addEventListener('click', ev => {
  const b = ev.target.closest('[data-toggle]');
  if (!b) return;
  state[b.dataset.toggle] = !state[b.dataset.toggle];
  try { localStorage.setItem(SAVED, JSON.stringify(state)); } catch { /* keep it for this visit */ }
  showToggles();
  if (db.words) render(false);
});
search.addEventListener('input', () => { if (db.words) { render(false); scrollTo(0, 0); } });
search.addEventListener('keydown', ev => { if (ev.key === 'Escape') { search.value = ''; render(false); } });
// A link always leaves the search, also when it points at the page underneath it.
document.addEventListener('click', ev => {
  const a = ev.target.closest('a[href^="#/"]');
  if (!a || !search.value) return;
  search.value = '';
  if (a.getAttribute('href') === (location.hash || '#/')) { ev.preventDefault(); render(true); }
});
document.addEventListener('keydown', ev => {
  if (ev.key === '/' && !/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) { ev.preventDefault(); search.focus(); }
});
addEventListener('hashchange', () => { search.value = ''; render(true); });

showToggles();
R.load().then(() => render(false)).catch(err => {
  console.error(err);
  main.innerHTML = '<p>The lessons could not be loaded. Check your connection and reload the page.</p>';
});
