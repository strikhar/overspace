/* Shared by all four directions: data helpers, routing on the hash, clocks, copy buttons.
   Routes: #<direction>[-<page>[-<project>]], e.g. #overline-work-covid-apps */
const D = window.DATA, dirs = {}, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const wait = ms => new Promise(r => setTimeout(r, calm.matches ? 0 : ms));
const EASE = 'cubic-bezier(.22,.8,.24,1)';
const bySlug = s => D.cases.find(c => c.slug === s);
const after = c => D.cases[(D.cases.indexOf(c) + 1) % D.cases.length];
const esc = s => String(s).replace(/[&<>"']/g, m => `&#${m.charCodeAt(0)};`);
const img = ([src, w, h], alt = '', attrs = '') => `<img src="${src}" width="${w}" height="${h}" alt="${esc(alt)}" ${attrs}>`;
const facts = c => [['Client', c.client], ['Year', c.year], ['Platform', c.platform], ['Services', c.services]].filter(f => f[1]).map(f => `<div><dt>${f[0]}</dt><dd>${f[1]}</dd></div>`).join('');
const stats = c => c.stats.length ? `<dl class="stats">${c.stats.map(s => `<div><dt>${s.num}</dt><dd>${s.text}</dd></div>`).join('')}</dl>` : '';
const blocks = c => c.blocks.map(b => `<section class="blk"><h2>${b.title}</h2><div class="txt">${b.paras.map(p => `<p>${p}</p>`).join('')}${b.points.length ? `<ul>${b.points.map(p => `<li>${p}</li>`).join('')}</ul>` : ''}</div>${b.figs.length ? `<div class="figs">${b.figs.map(f => `<figure class="${f.half ? 'half' : ''}">${img(f.img, f.cap, 'loading="lazy"')}<figcaption>${f.cap}</figcaption></figure>`).join('')}</div>` : ''}</section>`).join('');
const mail = () => `<button class="mail" data-copy="${D.email}" type="button"><span>${D.email}</span><small aria-live="polite">Copy</small></button>`;
const clocks = () => `<p class="clocks"><span>New York <time data-tz="America/New_York"></time></span> <span>Barcelona <time data-tz="Europe/Madrid"></time></span></p>`;
const tick = () => $$('[data-tz]').forEach(t => t.textContent = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: t.dataset.tz }).format());
const typing = e => /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey;

let now = {};
function parse() {
  const [dir, page = 'home', ...rest] = location.hash.slice(1).split('-');
  return dirs[dir] ? { dir, page, slug: rest.join('-') } : { dir: 'start' };
}
function go() {
  const to = parse(), app = $('#app'), first = to.dir !== now.dir;
  if (first) {
    dirs[now.dir]?.unmount?.();
    document.body.dataset.d = to.dir; document.body.removeAttribute('style');
    app.innerHTML = ''; scrollTo(0, 0);
    if (dirs[to.dir]) dirs[to.dir].mount(app); else startPage(app);
    $$('#switch a').forEach(a => a.hash === '#' + to.dir ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  }
  dirs[to.dir]?.show(to.page, to.slug, { first, from: now });
  $$('#app nav a').forEach(a => a.hash === `#${to.dir}-${to.page}` ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  now = to; tick();
}
function startPage(app) {
  const items = [
    ['overline', 'Overline', 'White, tight grid, one typeface. The bar from the logo is the only ornament: it marks where you are, then sweeps down the screen to bring in the next page.'],
    ['answer', 'Answer', 'A dark single column with a question field on every page. Say what you’re building and it puts together the projects and people that fit.'],
    ['altitude', 'Altitude', 'All the work seen from above. You go down from orbit to a map, to a street, to one project, and the pictures never cut.'],
    ['drafts', 'Drafts', 'A serif layout you can drag back to a wireframe or a sketch. New pages arrive the same way, from sketch to finished.'],
  ];
  app.innerHTML = `<main class="start"><h1>Four directions for overspace.co</h1><p>Each one is a small working site with real projects and copy. Open one and click around. Keys 1 to 4 switch between them.</p><ul>${items.map(i => `<li><a href="#${i[0]}"><img src="shots/${i[0]}.jpg" width="1280" height="800" alt="${i[1]} home page"><h2>${i[1]}</h2><p>${i[2]}</p></a></li>`).join('')}</ul></main>`;
}
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-copy]'); if (!b) return;
  const s = $('small', b);
  try { await navigator.clipboard.writeText(b.dataset.copy); s.textContent = 'Copied'; } catch { s.textContent = 'Select to copy'; }
  setTimeout(() => s.textContent = 'Copy', 1800);
});
addEventListener('keydown', e => {
  if (typing(e)) return;
  const d = ['overline', 'answer', 'altitude', 'drafts'][e.key - 1];
  if (d) location.hash = d; else dirs[now.dir]?.key?.(e);
});
function start() { addEventListener('hashchange', go); setInterval(tick, 10000); history.scrollRestoration = 'manual'; go(); }
