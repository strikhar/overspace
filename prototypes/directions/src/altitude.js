/* Altitude. The same 19 pictures stay on the page the whole time. Each view only gives
   them new places and sizes, so moving between pages reads as going up or down. */
dirs.altitude = (() => {
  let root, sky, text, tiles, sheet, raf = 0, level = '', spin = 0, settled = 0, hold = false, slugNow = '', turn = 0, pull = 0, labels = [], rects = [];
  const steps = ['far', 'home', 'street', 'work'];
  const N = D.cases.length, W = () => root.clientWidth, topY = () => $('.top', root).offsetHeight, bar = () => $('#switch').offsetHeight, H = () => innerHeight - bar();
  const order = D.cases.map((c, i) => i).sort((a, b) => rank(a) - rank(b)); // the work page starts with the biggest projects
  function rank(i) { const k = D.order.indexOf(D.cases[i].slug); return k < 0 ? 99 + i : k; }
  const person = s => D.team.find(t => t.id === s);

  /* ---- Preview choices: the line under the headline and the work page's headline. Remembered in this browser. ---- */
  const lines = [
    'For startups and growing teams. We probably have opinions about your onboarding.',
    'For startups and growing teams.',
    'Three designers, a lot of AI, and one long argument about your onboarding.',
  ];
  const heads = [
    'There’s a good chance you’ve used something we designed',
    'Millions of people have used something we designed',
    'A small team behind some very big products',
  ];
  const device = matchMedia('(prefers-color-scheme:light)');
  const opt = { text: 0, head: 0 };
  try { const o = JSON.parse(localStorage.altitude || '{}'); if (lines[o.text]) opt.text = o.text; if (heads[o.head]) opt.head = o.head; } catch { }
  function tone(t = device.matches ? 'light' : 'dark') { // the button in the preview bar overrides the device until the page reloads
    document.body.dataset.tone = t; $('#opts button').textContent = t === 'dark' ? 'Light' : 'Dark';
  }
  const follow = () => tone();
  function set(o) {
    Object.assign(opt, o); try { localStorage.altitude = JSON.stringify(opt); } catch { }
    $('#opts .o-text select').value = opt.text; $('#opts .o-head select').value = opt.head;
    const c = $('.center p', root); if (c) c.textContent = lines[opt.text];
    const h = $('.work h1', text); if (h) { h.innerHTML = heads[opt.head]; re(); }
  }

  /* ---- Where each picture goes at each level. ---- */
  const orbit = i => { // two slow rings around the headline
    const inner = i < 7, n = inner ? 7 : N - 7, k = inner ? i : i - 7, w = W(), h = H() - topY() - 44, slim = w < 700;
    const a = k / n * Math.PI * 2 + (inner ? spin : -spin * .7) + (inner ? .3 : 0);
    const rx = Math.min(w * (slim ? .56 : .46), 760) * (inner ? (slim ? .72 : .66) : 1), ry = h * (inner ? .345 : .455);
    const s = (slim ? 46 : Math.min(96, w * .062)) * (inner ? 1 : .74);
    return { x: w / 2 + Math.cos(a) * rx - s / 2, y: topY() + h / 2 + Math.sin(a) * ry - s / 2, w: s, h: s, r: s / 2 };
  };
  const byIndustry = D.sectors.map(s => [s, order.map(i => D.cases[i]).filter(c => c.sectors[0] === s)]).filter(g => g[1].length);
  const plan = {
    far: () => ({ h: H(), at: i => ({ x: W() / 2 - 2 + Math.cos(i) * 2, y: H() * .46 + Math.sin(i) * 2, w: 3, h: 3, r: 2 }) }),
    home: () => ({ h: H(), at: orbit }),
    street() { // two halves, then a grid
      const w = W(), m = 24, gap = 24, full = w - m * 2, cols = w < 700 ? 1 : w < 1200 ? 2 : 3, list = order, pos = {};
      let y = topY() + leadHeight() + 28, x = 0;
      const row = (items, n, ratio) => items.forEach((i, k) => {
        const cw = (full - (n - 1) * gap) / n, h = cw * ratio; x = k % n;
        pos[i] = { x: m + x * (cw + gap), y, w: cw, h, r: 6 };
        if (x === n - 1 || k === items.length - 1) y += h + (items.slice(k - x, k + 1).some(i => D.cases[i].note) ? 184 : 116);
      });
      if (cols === 1) row(list, cols, .72);
      else { row(list.slice(0, 2), 2, .62); row(list.slice(2), cols, .72); }
      return { h: y, at: i => pos[i] || { ...rects[i], o: 0 } };
    },
    map() { // the same pictures, small and grouped by industry
      const w = W(), slim = w < 700, m = 24, cols = slim ? 1 : w < 1100 ? 2 : 4, cw = (w - m * 2 - (cols - 1) * 24) / cols, per = slim ? 3 : 2, tw = (cw - 6 * (per - 1)) / per, th = tw * .72, pos = {}, y = Array(cols).fill(topY() + leadHeight() + 28); labels = [];
      byIndustry.forEach(([s, list]) => {
        const c = y.indexOf(Math.min(...y)), x = m + c * (cw + 24); labels.push([s, x, y[c]]);
        list.forEach((p, i) => pos[p.slug] = { x: x + (i % per) * (tw + 6), y: y[c] + 32 + Math.floor(i / per) * (th + 6), w: tw, h: th, r: 3 });
        y[c] += 32 + Math.ceil(list.length / per) * (th + 6) + 56;
      });
      return { h: Math.max(...y), at: i => pos[D.cases[i].slug] };
    },
    work(slug) {
      const w = W(), t = topY() + 12, m = 24, h = Math.min(innerHeight * .64, (w - 48) * .62), f = D.cases.findIndex(c => c.slug === slug), o = rects[f];
      const cx = o.x + o.w / 2, cy = o.y + o.h / 2;
      return { h: 0, pad: t + h + 40, at: i => { if (i === f) return { x: m, y: t, w: w - m * 2, h, r: 6 }; const q = rects[i]; return { x: w / 2 + (q.x + q.w / 2 - cx) * 5 - q.w, y: t + h / 2 + (q.y + q.h / 2 - cy) * 5 - q.h, w: q.w * 2, h: q.h * 2, r: 4, o: 0 }; } };
    },
    page() { // on text pages the projects line up on the horizon
      const w = W(), m = 24, s = Math.min(30, (w - 48) / N * .72), y = topY() + 20;
      return { h: 0, pad: y + s + 20, at: i => ({ x: m + i * (w - 48 - s) / (N - 1), y, w: s, h: s, r: s / 2 }) };
    },
    contact() { // far enough out that the projects are stars, kept clear of the words
      const w = W(), slim = w < 700, side = Math.max(24, w / 2 - 460);
      return { h: 0, at: i => { const a = i * .618 % 1, b = i * .569 % 1, s = 2 + i % 3; return { x: slim ? 24 + a * (w - 48) : i % 2 ? w - 24 - a * side : 24 + a * side, y: topY() + (slim ? b * 28 : b * H() * .5), w: s, h: s, r: s / 2, o: .8 }; } };
    },
  };
  const move = (t, x, y) => t.style.transform = `translate(${x}px,${y}px)`;
  function heightOf(html, sel) { // measured before the page is shown, because the pictures move first
    const t = text.cloneNode(); t.className = 'probe'; t.innerHTML = html; root.append(t);
    const h = $(sel, t).offsetHeight; t.remove(); return h;
  }
  const leadHeight = () => heightOf(intro('street'), '.work');
  function place(instant) {
    const p = (plan[level] || plan.page)(slugNow);
    root.style.setProperty('--H', H() + 'px');
    const R = Math.max(1000, W() * .75); root.style.setProperty('--drop', R - Math.sqrt(R * R - W() * W() / 4) + 'px'); // how far the horizon falls by the edge of the screen root.classList.toggle('still', instant); if (instant) root.offsetWidth;
    tiles.forEach((t, i) => {
      t.classList.toggle('big', order.indexOf(i) < 2);
      const r = p.at(i), o = r.o ?? 1;
      move(t, r.x, r.y); Object.assign(t.style, { width: r.w + 'px', height: r.h + 'px', borderRadius: r.r + 'px', opacity: o, pointerEvents: o === 1 ? '' : 'none' });
      if (level !== 'work') rects[i] = r; t.tabIndex = o < 1 || level === 'far' ? -1 : 0;
    });
    $('.planet', root).tabIndex = level === 'home' ? 0 : -1;
    sky.style.height = p.h + (/^(home|map|street)$/.test(level) ? heightOf(foot(), '.foot') : 0) + 'px'; text.style.paddingTop = (p.pad || 0) + 'px';
    if (instant) { root.offsetWidth; root.classList.remove('still'); }
  }
  function drift(t) {
    raf = requestAnimationFrame(drift);
    if (level !== 'home' || hold || calm.matches || t < settled || document.hidden) { drift.t = t; return; }
    spin += Math.min(50, t - (drift.t || t)) * .000022; drift.t = t;
    root.classList.add('still'); tiles.forEach((el, i) => { const p = orbit(i); move(el, p.x, p.y); rects[i] = p; });
  }

  /* ---- Pages ---- */
  const lead = (h, p) => `<header class="lead"><h1>${h}</h1><p>${p}</p></header>`;
  const tabs = on => `<p class="tabs">${[['street', 'All projects'], ['map', 'By industry']].map(t => `<a href="#altitude-${t[0]}"${on === t[0] ? ' aria-current="true"' : ''}>${t[1]}</a>`).join('')}</p>`;
  const intro = on => `<header class="work"><h1>${heads[opt.head]}</h1><p>We’ve helped dozens of teams bring a product to market, from the first official <a href="#altitude-work-covid-apps">COVID exposure apps</a> in the US to <a href="#altitude-work-seated">Seated</a>, a ticketing platform with 30 million fans, and <a href="#altitude-work-nifty">Nifty</a>, a project tool 20,000 teams have used.</p>${tabs(on)}</header>`;
  // every page of the site, on every page
  const link = (h, t) => `<li><a href="${h}"${h[0] === '#' ? '' : ' target="_blank" rel="noopener"'}>${t}</a></li>`;
  const ask = '?q=What+is+Overspace+%28overspace.co%29%3F';
  const foot = (withMail = true) => `<footer class="foot">${withMail ? mail() : ''}<nav class="cols" aria-label="All pages">
    <div><h2>Overspace</h2><ul>${link('#altitude-street', 'Work')}${link('#altitude-studio', 'Studio')}${link('#altitude-approach', 'Our approach')}${link('#altitude-contact', 'Availability')}${link('https://overspace.co/llms.txt', 'llms.txt')}</ul></div>
    <div class="two"><h2>Services</h2><ul>${D.pages.map(p => link('#altitude-services-' + p.slug, p.name)).join('')}${link('#altitude-services', 'All services')}</ul></div>
    <div class="two"><h2>Work</h2><ul>${order.map(i => link('#altitude-work-' + D.cases[i].slug, D.cases[i].client)).join('')}${link('#altitude-street', 'All projects')}</ul></div>
    <div><h2>Elsewhere</h2><ul>${D.social.map(l => link(l[1], l[0])).join('')}${link('https://chatgpt.com/' + ask, 'Ask ChatGPT')}${link('https://claude.ai/new' + ask, 'Ask Claude')}</ul></div>
  </nav><div class="base"><p>© 2026 Overspace. AI-first product design agency.</p>${clocks()}</div></footer>`;
  const section = (h, body) => `<section class="blk"><h2>${h}</h2><div class="txt">${body}</div></section>`;
  const ps = a => a.map(t => `<p>${t}</p>`).join('');
  const pairs = a => `<dl class="pairs">${a.map(x => `<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('')}</dl>`;
  const service = p => `<header class="chead sub"><h1>${p.title.replace(/\.$/, '')}</h1><p>${p.lede}</p></header>${section(p.ask, ps(p.what))}${section('Signs you need this', `<ul>${p.when.map(t => `<li>${t}</li>`).join('')}</ul>`)}${section('What you get', pairs(p.get))}${blocks(p)}${p.source ? section(p.source.title, `<p>${p.source.text}</p><p class="links"><a href="${p.source.link[1]}" target="_blank" rel="noopener">${p.source.link[0]}</a></p>`) : ''}${section('Before you write to us', pairs(p.faq))}${section('Often goes with', `<ul class="rel">${p.related.map(k => D.pages.find(x => x.slug === k)).map(x => `<li><a href="#altitude-services-${x.slug}">${x.name}</a> ${x.short}</li>`).join('')}</ul>`)}${foot()}`;
  const zone = { 'New York': 'America/New_York', Barcelona: 'Europe/Madrid' };
  const where = t => `<span class="tag">${t.city} <time data-tz="${zone[t.city]}"></time></span>`;
  // four full moons for this month's projects, and an empty one for the next
  const moons = `<div class="moons">${[-2, -1, 0, 1].map((a, i) => `<i class="moon" style="--a:${a};--i:${i}"></i>`).join('')}<a class="moon open" style="--a:2;--i:4" href="mailto:${D.email}?subject=Mid-January" aria-label="Write to us about the mid-January slot"></a><p style="--a:-.5"><b>This month</b>All four slots taken</p><p style="--a:2"><b>Mid-January</b>Slot open</p></div>`;
  const list = 'open.spotify.com/playlist/6omi8r724zLy112spOWjuf';
  const player = `<iframe title="Our Spotify playlist" src="https://open.spotify.com/embed/playlist/6omi8r724zLy112spOWjuf?utm_source=generator&theme=0" width="100%" height="352" allowfullscreen allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>`;
  // shown where the page isn't allowed to load Spotify, such as this preview
  const songs = [['Wonder Boy', 'Arthur Russell'], ['For The First Time, Again', 'Tyler Ballgame'], ['The Lovers That Never Were', 'Paul McCartney, Elvis Costello'], ['House', 'Connie Converse'], ['Human Racing', 'St. Vincent']];
  const noPlayer = `<div class="songs"><p><b>spring 26</b><a href="https://${list}" target="_blank" rel="noopener">Play on Spotify</a></p><ol>${songs.map(s => `<li>${s[0]}<span>${s[1]}</span></li>`).join('')}</ol><p>and 9 more</p></div>`;
  const blocked = e => { if (/spotify/.test(e.blockedURI)) { playing = noPlayer; const f = $('.play iframe', root); if (f) f.outerHTML = noPlayer; } };
  let playing = player;
  const copy = {
    far: () => `<p class="far">All ${N} projects are in that dot.</p>`,
    home: () => `<div class="center"><h1>AI-first product design, with human judgment</h1><p>${lines[opt.text]}</p><a class="go" href="#altitude-street">Explore our work</a></div>${foot()}`,
    street: () => intro('street') + foot(),
    map: () => intro('map') + labels.map(l => `<h2 class="lab" style="left:${l[1]}px;top:${l[2]}px">${l[0]}</h2>`).join('') + foot(),
    work: c => `<header class="chead"><h1>${c.claim || c.title}</h1><p>${c.summary}</p></header>${stats(c)}<dl class="facts">${facts(c)}</dl>${blocks(c)}<p class="next"><span>Next project</span><a href="#altitude-work-${after(c).slug}">${after(c).title}</a></p><p class="up"><a href="#altitude-street">All projects</a></p>${foot()}`,
    services: k => { const p = D.pages.find(x => x.slug === k); return p ? service(p) : `${lead('Services', 'We design the product, and your engineers build it.')}<ul class="svc">${D.pages.map(x => `<li><a href="#altitude-services-${x.slug}"><h2>${x.name}</h2><p>${x.short}</p></a></li>`).join('')}</ul>${foot()}`; },
    approach: () => { const a = D.approach; return `<header class="chead sub"><h1>How we work with AI</h1><p>We use AI to build prototypes, images and components faster. Our designers put the time that saves into your users and the harder decisions.</p></header>${section('What is an AI-first design agency?', ps(a.definition))}${section('How a project runs', pairs(D.process.map((x, i) => [x.name, `${a.steps[i][0]} <em>You get: ${a.steps[i][1][0].toLowerCase() + a.steps[i][1].slice(1)}.</em>`])))}<section class="blk wide"><h2>Us, or someone else?</h2><table><thead><tr>${a.compare_head.map(h => h ? `<th scope="col">${h}</th>` : '<td></td>').join('')}</tr></thead><tbody>${a.compare.map(w => `<tr><th scope="row">${w[0]}</th>${w.slice(1).map((v, i) => `<td data-h="${a.compare_head[i + 1]}">${v}</td>`).join('')}</tr>`).join('')}</tbody></table></section>${section('Before you write to us', pairs(a.faq.map(f => [f[0], f[1].replace(' The availability board on the home page shows where we are now.', ' The next opening is in mid-January.')])))}${foot()}`; },
    studio: () => `${lead('Studio', 'The people you meet on the first call are the ones who design your product.')}<div class="team">${D.team.map(t => `<a href="#altitude-studio-${t.id}" data-card="${t.id}"><span class="shot">${img(t.photo, '')}${where(t)}</span><h2>${t.name}</h2><p>${t.role.split(' · ')[1]}</p><p>${t.bio}</p></a>`).join('')}</div>${foot()}`,
    contact: () => `<header class="hello"><h1>Say hello</h1>${mail()}<p><a href="#altitude-studio-illia">Illia</a> usually answers. We take on four projects a month, and the next slot opens in mid-January.</p></header>${moons}<section class="play"><h2>What we’re listening to</h2>${playing}</section>${foot(false)}`,
  };

  /* ---- A designer's profile: the portrait on the card opens up into a sheet ---- */
  const profile = t => `<button class="shut" type="button" aria-label="Close">Close</button><div class="pic">${img(t.photo, t.name)}</div><div class="bio"><h2 id="who">${t.name}</h2><p class="dim">${t.role}</p>${where(t)}${t.about.map(p => `<p>${p}</p>`).join('')}<h3>Good at</h3><p>${t.skills.join(', ')}</p><p class="links">${t.links.filter(l => l[0] === 'LinkedIn').map(l => `<a href="${l[1]}" target="_blank" rel="noopener">${l[0]}</a>`).join('')}</p><p class="others">${D.team.filter(o => o !== t).map(o => `<a href="#altitude-studio-${o.id}">${img(o.photo, '')}${o.name.split(' ')[0]}</a>`).join('')}</p></div>`;
  const cardOf = id => $(`[data-card="${id}"] img`, text);
  // both ends of the opening: the sheet cut down to the card's portrait, and the whole sheet
  function unfold(id) {
    const from = cardOf(id)?.getBoundingClientRect(), box = sheet.getBoundingClientRect(), pic = $('.pic', sheet).getBoundingClientRect(), rad = getComputedStyle(sheet).borderRadius;
    if (!from || from.bottom < 0 || from.top > innerHeight) return { sheet: [{ clipPath: `inset(12% 0 0 0 round ${rad})`, opacity: 0, transform: 'translateY(48px)' }, { clipPath: `inset(0 round ${rad})`, opacity: 1, transform: 'none' }] };
    return {
      sheet: [{ clipPath: `inset(${from.top - box.top}px ${box.right - from.right}px ${box.bottom - from.bottom}px ${from.left - box.left}px round 6px)` }, { clipPath: `inset(0px 0px 0px 0px round ${rad})` }],
      pic: [{ transform: `translate(${from.left - pic.left}px,${from.top - pic.top}px) scale(${from.width / pic.width},${from.height / pic.height})` }, { transform: 'none' }],
    };
  }
  async function run(id, back) {
    if (calm.matches) return;
    const k = unfold(id), o = { duration: back ? 420 : 640, easing: 'cubic-bezier(.5,.05,.1,1)', direction: back ? 'reverse' : 'normal', fill: 'both' };
    sheet.scrollTop = 0; sheet.classList.add('moving'); if (back) sheet.classList.add('closing');
    const a = [sheet.animate(k.sheet, o)]; if (k.pic) a.push($('.pic', sheet).animate(k.pic, o));
    await Promise.all(a.map(x => x.finished)).catch(() => { }); if (!back) a.forEach(x => x.cancel()); sheet.classList.remove('moving'); return a;
  }
  async function openSheet(t) {
    const swap = sheet.open; sheet.dataset.id = t.id; sheet.classList.remove('closing');
    if (swap) { if (!calm.matches) await sheet.animate({ opacity: [1, 0] }, 140).finished; }
    sheet.innerHTML = profile(t); tick(); sheet.scrollTop = 0;
    if (swap) { sheet.animate({ opacity: [0, 1] }, 260); $('.shut', sheet).focus({ preventScroll: true }); return; }
    root.style.setProperty('--eye', scrollY - bar() + innerHeight / 2 + 'px');
    const k = cardOf(t.id); sheet.showModal(); root.classList.add('under');
    if (k) k.style.visibility = 'hidden'; await run(t.id); if (k) k.style.visibility = '';
  }
  async function closeSheet() {
    const id = sheet.dataset.id, k = cardOf(id); root.classList.remove('under');
    if (k) k.style.visibility = 'hidden'; const a = await run(id, true); if (k) k.style.visibility = '';
    sheet.close(); a?.forEach(x => x.cancel()); sheet.classList.remove('closing'); k?.closest('a').focus({ preventScroll: true });
  }

  async function show(p, s, { first }) {
    if (p === 'light' || p === 'dark') { tone(p); p = 'home'; }
    const who = p === 'studio' ? person(s) : null;
    if (!first && who && (level === 'studio' || level === 'contact')) { openSheet(who); return; }
    if (sheet.open) { closeSheet(); if (p === level) return; }
    const n = ++turn, c = p === 'work' ? bySlug(s) : null, came = level, was = slugNow;
    if (p === 'work' && !c) p = 'street'; if (!copy[p]) p = 'home';
    const swap = !first && (p === 'map' && came === 'street' || p === 'street' && came === 'map'); // same page, only the pictures regroup
    if (!swap) text.classList.add('leave');
    if (first && p === 'work') { level = 'street'; place(true); }
    if (!first) { // jump the scroll and shift the pictures by the same amount, so nothing moves on screen
      const seen = tiles.map(t => t.getBoundingClientRect()), back = came === 'work' && p === 'street';
      root.classList.add('still');
      if (back) { const g = plan.street(), r = g.at(D.cases.findIndex(k => k.slug === was)); text.innerHTML = ''; root.dataset.l = document.body.dataset.l = p; sky.style.height = g.h + 'px'; scrollTo(0, Math.max(0, bar() + r.y + r.h / 2 - innerHeight / 2)); }
      else scrollTo(0, 0);
      const top = root.getBoundingClientRect().top;
      tiles.forEach((t, i) => { const r = seen[i]; move(t, r.left, r.top - top); if (level !== 'work') rects[i] = { ...rects[i], x: r.left, y: r.top - top }; });
      root.offsetWidth; root.classList.remove('still');
    }
    if (p === 'work' && level === 'work') { // project to project: go up to the street first
      level = 'street'; place(false); await wait(520); if (n !== turn) return;
    }
    level = p; slugNow = s; root.dataset.l = p; document.body.dataset.l = p; settled = performance.now() + 1100;
    place(first && p !== 'work'); tiles.forEach((t, i) => t.classList.toggle('focus', !!c && D.cases[i] === c));
    if (swap) { text.innerHTML = copy[p](); tick(); $('.tabs [aria-current]', text)?.focus({ preventScroll: true }); return; }
    await wait(first ? 0 : p === 'home' ? 620 : 300); if (n !== turn) return;
    text.innerHTML = copy[p](c || s); text.classList.remove('leave'); tick(); if (!first) text.focus({ preventScroll: true });
    if (who) { await wait(first ? 200 : 500); if (n === turn) openSheet(who); }
  }
  const re = () => { place(true); if (level === 'map') { text.innerHTML = copy.map(); tick(); } };
  function step(d) {
    const i = steps.indexOf(level); if (i < 0) { location.hash = '#altitude'; return; }
    const k = steps[Math.max(0, Math.min(steps.length - 1, i + d))]; if (k === level) return;
    location.hash = k === 'home' ? '#altitude' : k === 'work' ? `#altitude-work-${slugNow || 'giftly'}` : '#altitude-' + k;
  }

  return {
    mount(app) {
      root = app; rects = [];
      app.innerHTML = `<div class="top"><a class="home" href="#altitude" aria-label="Overspace home"><i class="mark"></i></a><nav aria-label="Main"><a href="#altitude-street">Work</a><a href="#altitude-services">Services</a><a href="#altitude-studio">Studio</a><a href="#altitude-contact">Contact</a></nav></div><div class="sky">${D.cases.map(c => `<a class="t" href="#altitude-work-${c.slug}" aria-label="${c.client}: ${c.title}">${img(c.cover, '', `style="object-position:${c.pos}"`)}<span class="cap"><b>${c.client}</b><span>${c.tile}</span>${c.note ? `<small>${c.note}</small>` : ''}</span></a>`).join('')}</div><main tabindex="-1"></main><a class="planet" href="#altitude-contact"><span>The next opening is mid-January</span></a><dialog class="who" aria-labelledby="who"></dialog>`;
      sky = $('.sky', app); text = $('main', app); tiles = $$('.t', app); sheet = $('dialog', app);
      const o = document.createElement('div'); o.id = 'opts';
      const menu = (k, label, list) => `<label class="o-${k}">${label} <select>${list.map((t, i) => `<option value="${i}">${t}</option>`).join('')}</select></label>`;
      o.innerHTML = `${menu('text', 'Description', lines)}${menu('head', 'Headline', heads)}<button type="button"></button>`;
      $('#switch').append(o); set({}); tone(); device.addEventListener('change', follow);
      $('.o-text select', o).onchange = e => set({ text: +e.target.value }); $('.o-head select', o).onchange = e => set({ head: +e.target.value });
      $('button', o).onclick = () => tone(document.body.dataset.tone === 'dark' ? 'light' : 'dark');
      const shut = () => location.hash = '#altitude-' + level;
      sheet.oncancel = e => { e.preventDefault(); shut(); }; sheet.onclick = e => { if (e.target === sheet && !sheet.classList.contains('moving') || e.target.closest('.shut')) shut(); };
      $('.home', app).onclick = e => { if (level === 'home') { e.preventDefault(); location.hash = '#altitude-far'; } }; // home, from home: one step further out
      const outer = () => level === 'far';
      app.onwheel = e => { if (!outer() || performance.now() < settled) return; pull = Math.max(0, pull + e.deltaY); if (pull > 160) { pull = 0; step(1); } };
      app.ontouchstart = e => pull = e.touches[0].clientY;
      app.ontouchend = e => { if (outer() && pull - e.changedTouches[0].clientY > 70) step(1); pull = 0; };
      sky.onpointerover = e => hold = !!e.target.closest('.t'); sky.onpointerleave = () => hold = false;
      sky.onfocusin = () => hold = true; sky.onfocusout = () => hold = false;
      addEventListener('resize', re); document.addEventListener('securitypolicyviolation', blocked); raf = requestAnimationFrame(drift);
    },
    unmount() {
      turn++; cancelAnimationFrame(raf); removeEventListener('resize', re); device.removeEventListener('change', follow); document.removeEventListener('securitypolicyviolation', blocked); $('#opts')?.remove();
      root.onwheel = root.ontouchstart = root.ontouchend = null; root.classList.remove('still', 'under'); root.removeAttribute('style');
      delete root.dataset.l; ['l', 'tone'].forEach(k => delete document.body.dataset[k]); level = '';
    },
    show,
    key(e) {
      if (sheet.open) { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) location.hash = '#altitude-studio-' + D.team[(D.team.indexOf(person(sheet.dataset.id)) + d + D.team.length) % D.team.length].id; return; }
      if (e.key === '-' || e.key === 'Escape' || e.key === 'ArrowUp' && level === 'home') step(-1);
      if (e.key === '+' || e.key === '=') step(1);
    },
  };
})();
