/* Altitude. The same 19 pictures stay on the page the whole time. Each view only gives
   them new places and sizes, so moving between pages reads as going up or down. */
dirs.altitude = (() => {
  let root, sky, text, tiles, raf = 0, level = '', spin = 0, settled = 0, hold = false, slugNow = '', turn = 0, pull = 0;
  const steps = ['far', 'home', 'map', 'street', 'work'];
  const person = s => D.team.find(t => t.id === s), full = 'At capacity · Booking mid-January';
  // light or dark: a choice for the preview, remembered in this browser
  let tone = 'dark'; try { tone = localStorage.altitudeTone || tone; } catch { }
  const setTone = t => { tone = t; document.body.dataset.tone = t; $('#tone').ariaLabel = t === 'dark' ? 'Switch to light' : 'Switch to dark'; $('#tone').textContent = t === 'dark' ? 'Light' : 'Dark'; try { localStorage.altitudeTone = t; } catch { } };
  const N = D.cases.length, W = () => root.clientWidth, topY = () => $('.top', root).offsetHeight;
  const byIndustry = D.sectors.map(s => [s, D.cases.filter(c => c.sectors[0] === s)]).filter(g => g[1].length);
  const orbit = i => { // two slow rings around the headline
    const inner = i < 7, n = inner ? 7 : N - 7, k = inner ? i : i - 7, w = W(), h = innerHeight - topY() - 40, slim = w < 700;
    const a = k / n * Math.PI * 2 + (inner ? spin : -spin * .7) + (inner ? .3 : 0);
    const rx = Math.min(w * (slim ? .56 : .46), 760) * (inner ? (slim ? .72 : .66) : 1), ry = h * (inner ? .335 : .455);
    const s = (slim ? 46 : Math.min(96, w * .062)) * (inner ? 1 : .74);
    return { x: w / 2 + Math.cos(a) * rx - s / 2, y: topY() + h / 2 + Math.sin(a) * ry - s / 2, w: s, h: s, r: s / 2 };
  };
  const plan = {
    far: () => ({ h: innerHeight, at: i => ({ x: W() / 2 - 2 + Math.cos(i) * 2, y: innerHeight * .46 + Math.sin(i) * 2, w: 3, h: 3, r: 2 }) }),
    home: () => ({ h: innerHeight - 1, at: orbit }),
    map() {
      const w = W(), slim = w < 700, m = 24, cols = slim ? 1 : w < 1100 ? 2 : 4, cw = (w - m * 2 - (cols - 1) * 24) / cols, per = slim ? 3 : 2, tw = (cw - 6 * (per - 1)) / per, th = tw * .72, pos = {}, y = Array(cols).fill(topY() + 150); labels = [];
      byIndustry.forEach(([s, list], g) => {
        const c = y.indexOf(Math.min(...y)), x = m + c * (cw + 24); labels.push([s, x, y[c]]);
        list.forEach((p, i) => pos[p.slug] = { x: x + (i % per) * (tw + 6), y: y[c] + 32 + Math.floor(i / per) * (th + 6), w: tw, h: th, r: 3 });
        y[c] += 32 + Math.ceil(list.length / per) * (th + 6) + 56;
      });
      return { h: Math.max(...y) + 150, at: i => pos[D.cases[i].slug] };
    },
    street() {
      const w = W(), m = 24, cols = w < 700 ? 1 : w < 1200 ? 2 : 3, gap = 24, cw = (w - m * 2 - (cols - 1) * gap) / cols, ch = cw * .72;
      return { h: topY() + 150 + Math.ceil(N / cols) * (ch + 92) + 150, at: i => ({ x: m + (i % cols) * (cw + gap), y: topY() + 150 + Math.floor(i / cols) * (ch + 92), w: cw, h: ch, r: 5 }) };
    },
    work(slug) {
      const w = W(), t = topY() + 12, m = 24, h = Math.min(innerHeight * .64, (w - 48) * .62), f = D.cases.findIndex(c => c.slug === slug), o = lastRects[f];
      const cx = o.x + o.w / 2, cy = o.y + o.h / 2;
      return { h: 0, pad: t + h + 40, at: i => { if (i === f) return { x: m, y: t, w: w - m * 2, h, r: 6 }; const q = lastRects[i]; return { x: w / 2 + (q.x + q.w / 2 - cx) * 5 - q.w, y: t + h / 2 + (q.y + q.h / 2 - cy) * 5 - q.h, w: q.w * 2, h: q.h * 2, r: 4, o: 0 }; } };
    },
    page() { // on text pages the projects line up on the horizon
      const w = W(), m = 24, s = Math.min(30, (w - 48) / N * .72), y = topY() + 20;
      return { h: 0, pad: y + s + 20, at: i => ({ x: m + i * (w - 48 - s) / (N - 1), y, w: s, h: s, r: s / 2 }) };
    },
  };
  let labels = [], lastRects = [];
  const setTile = (t, p) => { t.style.transform = `translate(${p.x}px,${p.y}px)`; t.style.width = p.w + 'px'; t.style.height = p.h + 'px'; t.style.borderRadius = p.r + 'px'; t.style.opacity = p.o ?? 1; };
  function place(instant) {
    const p = (plan[level] || plan.page)(slugNow);
    root.classList.toggle('still', instant);
    if (instant) root.offsetWidth;
    tiles.forEach((t, i) => { const r = p.at(i); setTile(t, r); if (level !== 'work') lastRects[i] = r; t.tabIndex = r.o === 0 || level === 'far' ? -1 : 0; });
    sky.style.height = p.h + 'px'; text.style.paddingTop = (p.pad || 0) + 'px';
    if (instant) { root.offsetWidth; root.classList.remove('still'); }
  }
  function drift(t) {
    raf = requestAnimationFrame(drift);
    if (level !== 'home' || hold || calm.matches || t < settled || document.hidden) { drift.t = t; return; }
    spin += Math.min(50, t - (drift.t || t)) * .000022; drift.t = t;
    root.classList.add('still'); tiles.forEach((el, i) => { const p = orbit(i); el.style.transform = `translate(${p.x}px,${p.y}px)`; lastRects[i] = p; });
  }
  const lead = (h, p) => `<header class="lead"><h1>${h}</h1><p>${p}</p></header>`;
  const views = on => `<a href="#altitude-map"${on === 'map' ? ' aria-current="true"' : ''}>By industry</a> <a href="#altitude-street"${on === 'street' ? ' aria-current="true"' : ''}>All projects</a>`;
  const foot = `<footer class="foot">${mail()}<p>${full}</p></footer>`;
  const copy = {
    far: () => `<p class="far">All ${N} projects are in that dot.</p>`,
    home: () => `<div class="center"><h1>AI-first product design, with human judgment</h1><p>Overspace designs digital products for startups and growing teams. We’re in New York and Barcelona.</p><a class="go" href="#altitude-map">Explore our work</a><p class="note"><a href="#altitude-contact"><i class="dot"></i>${full}</a></p></div>`,
    map: () => lead('Work', views('map')) + labels.map(l => `<h2 class="lab" style="left:${l[1]}px;top:${l[2]}px">${l[0]}</h2>`).join('') + foot,
    street: () => lead('Work', views('street')) + foot,
    work: c => `<header class="chead"><h1>${c.title}</h1><p>${c.summary}</p></header><dl class="facts">${facts(c)}</dl>${stats(c)}${blocks(c)}<p class="next"><span>Next project</span><a href="#altitude-work-${after(c).slug}">${after(c).title}</a></p><p class="up"><a href="#altitude-street">All projects</a></p>${foot}`,
    services: () => `${lead('Services', 'We design the product, and your engineers build it.')}<ul class="svc">${D.services.map(s => `<li><h2>${s.name}</h2><p>${s.text}</p></li>`).join('')}</ul>${foot}`,
    studio: () => `${lead('Studio', 'The people you meet on the first call are the ones who design your product.')}<div class="team">${D.team.map(t => `<a href="#altitude-studio-${t.id}">${img(t.photo, '', `data-who="${t.id}"`)}<h2>${t.name}</h2><p>${t.role.split(' · ')[1]}, ${t.city}</p><p>${t.bio}</p></a>`).join('')}</div>${foot}`,
    person(t) {
      const next = D.team[(D.team.indexOf(t) + 1) % D.team.length];
      return `<article class="who">${img(t.photo, t.name, `data-who="${t.id}"`)}<div><h1>${t.name}</h1><p class="dim">${t.role}<br>${t.city}</p>${t.about.map(p => `<p>${p}</p>`).join('')}<h2>Good at</h2><p>${t.skills.join(', ')}</p><p class="links">${t.links.map(l => `<a href="${l[1]}" target="_blank" rel="noopener">${l[0]}</a>`).join('')}</p></div></article><p class="next"><span>Next</span><a href="#altitude-studio-${next.id}">${next.name}</a></p><p class="up"><a href="#altitude-studio">Everyone</a></p>${foot}`;
    },
    contact: () => `${lead('Say hello', '<a href="#altitude-studio-illia">Illia</a> usually answers. We take on four projects a month. We’re at capacity right now and booking for mid-January.')}${mail()}${clocks()}`,
  };
  async function show(p, s, { first }) {
    const n = ++turn, c = p === 'work' ? bySlug(s) : null, who = p === 'studio' ? person(s) : null, old = who || level === 'studio' ? $$('[data-who]', text).map(e => [e.dataset.who, e.getBoundingClientRect()]) : [], came = level, was = slugNow;
    if (p === 'light' || p === 'dark') { setTone(p); p = 'home'; }
    if (p === 'work' && !c) p = 'street'; if (!copy[p]) p = 'home';
    const y = first ? 0 : scrollY;
    text.classList.add('leave');
    if (first && p === 'work') { level = 'street'; place(true); }
    // jump the scroll to the top and shift the pictures by the same amount, so nothing moves on screen
    const bar = $('#switch').offsetHeight, back = !first && came === 'work' && p === 'street'; let dy = Math.max(0, y - bar);
    if (dy) { root.classList.add('still'); tiles.forEach((t, i) => { const r = t.getBoundingClientRect(); lastRects[i] = { x: r.left, y: r.top, w: r.width, h: r.height }; t.style.transform = `translate(${r.left}px,${r.top}px)`; }); sky.style.height = '100vh'; scrollTo(0, bar); root.offsetWidth; }
    if (back) { // coming back from a project: stop where its picture sits in the list
      const pl = plan.street(), i = D.cases.findIndex(k => k.slug === was), r = pl.at(i); root.classList.add('still'); sky.style.height = pl.h + 'px'; text.innerHTML = '';
      root.dataset.l = document.body.dataset.l = p; scrollTo(0, Math.max(scrollY, bar + r.y + r.h / 2 - innerHeight / 2)); const d = Math.max(0, scrollY - bar);
      tiles.forEach((t, k) => { const o = t.getBoundingClientRect(); t.style.transform = `translate(${o.left}px,${o.top + d * 2}px)`; }); root.offsetWidth;
    }
    root.classList.remove('still');
    if (p === 'work' && level === 'work') { // project to project: go up to the street first
      level = 'street'; place(false); await wait(520); if (n !== turn) return;
    }
    level = p; slugNow = s; root.dataset.l = p; document.body.dataset.l = p; settled = performance.now() + 1100;
    place(first && p !== 'work'); tiles.forEach((t, i) => t.classList.toggle('focus', D.cases[i] === c));
    await wait(first ? 0 : p === 'home' ? 620 : 300); if (n !== turn) return;
    text.innerHTML = who ? copy.person(who) : copy[p](c); text.classList.remove('leave'); tick(); if (!first) text.focus({ preventScroll: true });
    // the portrait grows from the studio card into the profile, and back
    if (!calm.matches) $$('[data-who]', text).forEach(e => { const o = old.find(k => k[0] === e.dataset.who)?.[1], r = e.getBoundingClientRect(); if (o && r.width) e.animate([{ transformOrigin: '0 0', transform: `translate(${o.left - r.left}px,${o.top - r.top}px) scale(${o.width / r.width},${o.height / r.height})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.5,.05,.1,1)' }); });
  }
  const re = () => { if (root) { place(true); if (level === 'map') text.innerHTML = copy.map(); } };
  function step(d) {
    const i = steps.indexOf(level); if (i < 0) { location.hash = '#altitude'; return; }
    const k = steps[Math.max(0, Math.min(4, i + d))]; if (k === level) return;
    location.hash = k === 'home' ? '#altitude' : k === 'work' ? `#altitude-work-${slugNow || 'giftly'}` : '#altitude-' + k;
  }
  return {
    mount(app) {
      app.innerHTML = `<div class="top"><a class="home" href="#altitude" aria-label="Overspace home"><i class="mark"></i></a><a class="full" href="#altitude-contact"><i class="dot"></i>${full}</a><nav aria-label="Main"><a href="#altitude-street">Work</a><a href="#altitude-services">Services</a><a href="#altitude-studio">Studio</a><a href="#altitude-contact">Contact</a></nav></div><div class="sky">${D.cases.map(c => `<a class="t" href="#altitude-work-${c.slug}" aria-label="${c.client}: ${c.title}">${img(c.cover, '', `style="object-position:${c.pos}"`)}<span class="cap"><b>${c.client}</b>${c.title}</span></a>`).join('')}</div><main tabindex="-1"></main>`;
      root = app; sky = $('.sky', app); text = $('main', app); tiles = $$('.t', app);
      $('#tone').hidden = false; setTone(tone); $('#tone').onclick = () => setTone(tone === 'dark' ? 'light' : 'dark');
      $('.home', app).onclick = e => { if (level === 'home') { e.preventDefault(); location.hash = '#altitude-far'; } }; // home, from home: one step further out
      app.onwheel = e => { if (level !== 'home' && level !== 'far' || performance.now() < settled) return; pull = Math.max(0, pull + e.deltaY); if (pull > 160) { pull = 0; step(1); } };
      app.ontouchstart = e => pull = e.touches[0].clientY;
      app.ontouchend = e => { if ((level === 'home' || level === 'far') && pull - e.changedTouches[0].clientY > 70) step(1); pull = 0; };
      sky.onpointerover = e => hold = !!e.target.closest('.t'); sky.onpointerleave = () => hold = false;
      sky.onfocusin = () => hold = true; sky.onfocusout = () => hold = false;
      addEventListener('resize', re); raf = requestAnimationFrame(drift);
    },
    unmount() { turn++; $('#tone').hidden = true; root.onwheel = root.ontouchstart = root.ontouchend = null; delete document.body.dataset.tone; cancelAnimationFrame(raf); removeEventListener('resize', re); delete document.body.dataset.l; delete root.dataset.l; root.classList.remove('still'); level = ''; },
    show, key(e) { if (e.key === '-' || e.key === 'ArrowUp' && level === 'home') step(-1); if (e.key === '+' || e.key === '=') step(1); if (e.key === 'Escape') level === 'studio' && slugNow ? location.hash = '#altitude-studio' : step(-1); },
  };
})();
