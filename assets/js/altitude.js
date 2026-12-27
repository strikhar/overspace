/* Altitude. The same 20 project pictures stay on the page the whole time. Each page only gives them
   new places and sizes, so moving between pages reads as going up or down.

   Every page is a complete HTML file (scripts/build.py). A click fetches the next file, moves the
   pictures, and swaps the text. If anything goes wrong it falls back to a normal page load.

   body[data-l] is the level: far, home, street (Work), map (Work, by industry), work (one project),
   or a text page: services, approach, studio, contact, lost. No dependencies. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  const wait = ms => new Promise(r => setTimeout(r, calm.matches ? 0 : ms));

  const root = $('#app'), sky = $('.sky'), text = $('.page'), planet = $('.planet'), tiles = $$('.t');
  const N = tiles.length, slugs = tiles.map(t => t.dataset.slug), noted = tiles.map(t => !!$('small', t));
  const sheet = document.createElement('dialog');
  sheet.className = 'who'; root.append(sheet);

  let here = strip(location), level = '', slugNow = '', source = text.innerHTML; // the page as the server sent it, used for measuring
  let turn = 0, spin = 0, settled = 0, hold = false, pull = 0, rects = [], labels = [];
  let width = root.clientWidth, height = innerHeight;

  function strip(u) { return u.origin + u.pathname.replace(/index\.html$/, ''); }
  const W = () => root.clientWidth, H = () => height, topY = () => $('.top').offsetHeight;

  /* ---- Where each picture goes at each level. h = height of the pictures' area, pad = where the text starts. ---- */
  const orbit = i => { // two slow rings around the headline
    const inner = i < 7, n = inner ? 7 : N - 7, k = inner ? i : i - 7, w = W(), h = H() - topY() - 44, slim = w < 700;
    const a = k / n * Math.PI * 2 + (inner ? spin : -spin * .7) + (inner ? .3 : 0);
    const rx = Math.min(w * (slim ? .56 : .46), 760) * (inner ? (slim ? .72 : .66) : 1), ry = h * (inner ? .345 : .455);
    const s = (slim ? 46 : Math.min(96, w * .062)) * (inner ? 1 : .74);
    return { x: w / 2 + Math.cos(a) * rx - s / 2, y: topY() + h / 2 + Math.sin(a) * ry - s / 2, w: s, h: s, r: s / 2 };
  };
  const industries = new Map();
  tiles.forEach((t, i) => industries.set(t.dataset.sector, [...industries.get(t.dataset.sector) || [], i]));

  const plan = {
    far: () => ({ h: H(), at: i => ({ x: W() / 2 - 2 + Math.cos(i) * 2, y: H() * .46 + Math.sin(i) * 2, w: 3, h: 3, r: 2 }) }),
    home: () => ({ h: H(), at: orbit }),
    street() { // two halves, then a grid
      const w = W(), m = 24, gap = 24, full = w - m * 2, cols = w < 700 ? 1 : w < 1200 ? 2 : 3, all = tiles.map((_, i) => i), pos = [];
      let y = topY() + leadHeight() + 28;
      const rows = (items, n, ratio) => items.forEach((i, k) => {
        const cw = (full - (n - 1) * gap) / n, h = cw * ratio, x = k % n;
        pos[i] = { x: m + x * (cw + gap), y, w: cw, h, r: 6 };
        if (x === n - 1 || k === items.length - 1) y += h + (items.slice(k - x, k + 1).some(i => noted[i]) ? 184 : 116);
      });
      if (cols === 1) rows(all, 1, .72);
      else { rows(all.slice(0, 2), 2, .62); rows(all.slice(2), cols, .72); }
      return { h: y, at: i => pos[i] };
    },
    map() { // the same pictures, small and grouped by industry
      const w = W(), slim = w < 700, m = 24, cols = slim ? 1 : w < 1100 ? 2 : 4, cw = (w - m * 2 - (cols - 1) * 24) / cols;
      const per = slim ? 3 : 2, tw = (cw - 6 * (per - 1)) / per, th = tw * .72, pos = [], y = Array(cols).fill(topY() + leadHeight() + 28);
      labels = [];
      industries.forEach((list, title) => {
        const c = y.indexOf(Math.min(...y)), x = m + c * (cw + 24);
        labels.push([title, x, y[c]]);
        list.forEach((i, k) => pos[i] = { x: x + (k % per) * (tw + 6), y: y[c] + 32 + Math.floor(k / per) * (th + 6), w: tw, h: th, r: 3 });
        y[c] += 32 + Math.ceil(list.length / per) * (th + 6) + 56;
      });
      return { h: Math.max(...y), at: i => pos[i] };
    },
    work(slug) { // one project comes close, beside its headline or, with a showreel, above it, and the others fly past it
      const w = W(), t = topY() + 12, f = slugs.indexOf(slug), o = rects[f], slim = innerWidth <= 700, film = !!tiles[f].dataset.film, over = slim || film;
      const full = Math.min(w - 48, 1440), pw = over ? full : Math.round((full - 24) * 7 / 12), x = Math.round((w + full) / 2 - pw); // the text column in .blk
      const pic = $('img', tiles[f]), h = Math.round(film ? pw * pic.getAttribute('height') / pic.getAttribute('width') : slim ? Math.min(H() * .64, pw * .62) : pw * Math.min(.72, pic.getAttribute('height') / pic.getAttribute('width')));
      root.style.setProperty('--pic', h + 'px');
      const cx = o.x + o.w / 2, cy = o.y + o.h / 2;
      return {
        h: 0, pad: over ? t + h + (slim ? 40 : 56) : t, at: i => {
          if (i === f) return { x, y: t, w: pw, h, r: 6 };
          const q = rects[i];
          return { x: x + pw / 2 + (q.x + q.w / 2 - cx) * 5 - q.w, y: t + h / 2 + (q.y + q.h / 2 - cy) * 5 - q.h, w: q.w * 2, h: q.h * 2, r: 4, o: 0 };
        }
      };
    },
    page() { // on text pages the projects line up on the horizon
      const w = W(), m = 24, s = Math.min(30, (w - 48) / N * .72), y = topY() + 20;
      return { h: 0, pad: y + s + 20, at: i => ({ x: m + i * (w - 48 - s) / (N - 1), y, w: s, h: s, r: s / 2 }) };
    },
    contact() { // far enough out that the projects are stars, kept clear of the words
      const w = W(), slim = w < 700, side = Math.max(24, w / 2 - 460);
      return {
        h: 0, at: i => {
          const a = i * .618 % 1, b = i * .569 % 1, s = 2 + i % 3;
          return { x: slim ? 24 + a * (w - 48) : i % 2 ? w - 24 - a * side : 24 + a * side, y: topY() + (slim ? b * 28 : b * H() * .5), w: s, h: s, r: s / 2, o: .8 };
        }
      };
    },
  };

  function heightOf(sel) { // measured before the page is shown, because the pictures move first
    const t = text.cloneNode();
    t.className = 'page probe'; t.innerHTML = source; root.append(t);
    const h = $(sel, t)?.offsetHeight || 0;
    t.remove();
    return h;
  }
  const leadHeight = () => heightOf('.work');
  const move = (t, x, y) => t.style.transform = `translate(${x}px,${y}px)`;

  function place(instant) {
    const p = (plan[level] || plan.page)(slugNow), R = Math.max(1000, W() * .75);
    root.style.setProperty('--H', H() + 'px');
    root.style.setProperty('--drop', R - Math.sqrt(R * R - W() * W() / 4) + 'px'); // how far the horizon falls by the edge of the screen
    if (instant) { root.classList.add('still'); root.offsetWidth; }
    tiles.forEach((t, i) => {
      const r = p.at(i), o = r.o ?? 1;
      t.classList.toggle('big', i < 2);
      move(t, r.x, r.y);
      Object.assign(t.style, { width: r.w + 'px', height: r.h + 'px', borderRadius: r.r + 'px', opacity: o, pointerEvents: o === 1 ? '' : 'none' });
      if (o) $('img', t).sizes = Math.max(48, Math.ceil(r.w)) + 'px'; // the small copy while it is small
      if (level !== 'work') rects[i] = r;
      t.tabIndex = o < 1 || level === 'far' ? -1 : 0;
    });
    planet.tabIndex = level === 'home' ? 0 : -1;
    sky.style.height = p.h + (/^(home|map|street)$/.test(level) ? heightOf('.foot') : 0) + 'px';
    text.style.paddingTop = (p.pad || 0) + 'px';
    if (instant) { root.offsetWidth; root.classList.remove('still'); }
    cue(p.at, instant);
  }

  /* ---- Showreels. A project with one plays it over its cover, on the Work page and on its own page: once, when it comes on
     screen, unless the visitor paused it or prefers less motion. Each has a button beside its link, because a link can't hold one. ---- */
  const icon = { Pause: 'M12 10h3v12h-3zM17 10h3v12h-3z', Play: 'M13 10.5v11l8.5-5.5z', Replay: 'M16 10.5V7.5l-5 4 5 4v-3a4.5 4.5 0 1 1-4.5 4.5h-2A6.5 6.5 0 1 0 16 10.5z' };
  const reels = tiles.flatMap((t, i) => t.dataset.film ? [{ t, i, b: document.createElement('button'), film: new URL(t.dataset.film, location).href, small: new URL(t.dataset.small, location).href }] : []);
  let moving = 0;
  const live = r => level === 'street' || level === 'work' && slugs[r.i] === slugNow;
  function say(r) {
    const word = r.v && !r.v.paused && !r.v.ended ? 'Pause' : r.done ? 'Replay' : 'Play';
    r.b.innerHTML = `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="${icon[word]}"/></svg>`;
    r.b.setAttribute('aria-label', `${word} the ${$('.cap b', r.t).textContent} showreel`);
  }
  function play(r) {
    const src = level === 'work' && innerWidth > 700 ? r.film : r.src || r.small; // the full copy only where it is shown large
    if (r.src !== src) {
      const old = r.v, v = document.createElement('video');
      Object.assign(v, { muted: true, playsInline: true, src, currentTime: old && !old.ended ? old.currentTime : 0 });
      v.setAttribute('aria-hidden', 'true');
      v.onplaying = () => { v.classList.add('on'); old?.remove(); };
      v.onplay = v.onpause = () => say(r);
      v.onended = () => { r.done = true; say(r); };
      old?.pause(); r.v = v; r.src = src; r.t.append(v);
    }
    r.done = false;
    r.v.play().catch(() => { }); // some phones refuse, for example to save battery: the button still works
  }
  const auto = r => { if (r.seen && live(r) && !r.held && !r.done && !calm.matches && !navigator.connection?.saveData) play(r); };
  const flip = r => { r.held = !!r.v && !r.v.paused; r.held ? r.v.pause() : play(r); };
  const audience = new IntersectionObserver(seen => seen.forEach(({ target, isIntersecting }) => {
    const r = reels.find(r => r.t === target);
    r.seen = isIntersecting;
    if (!r.seen) r.v?.pause(); else if (!moving) auto(r);
  }), { threshold: .5 });
  reels.forEach(r => {
    r.b.type = 'button'; r.b.className = 'reel'; r.b.onclick = () => flip(r);
    r.t.after(r.b); say(r); audience.observe(r.t);
  });
  function cue(at, instant) { // after the pictures have moved
    clearTimeout(moving);
    reels.forEach(r => { r.b.classList.remove('on'); if (!live(r)) r.v?.pause(); });
    moving = setTimeout(() => {
      moving = 0;
      reels.filter(live).forEach(r => { const p = at(r.i); move(r.b, p.x + p.w - 52, p.y + p.h - 52); r.b.classList.add('on'); auto(r); });
    }, instant || calm.matches ? 0 : 1000);
  }

  function drift(t) {
    requestAnimationFrame(drift);
    if (level === 'home' && !hold && !calm.matches && t > settled && !document.hidden) {
      spin += Math.min(50, t - (drift.t || t)) * .000022;
      root.classList.add('still');
      tiles.forEach((el, i) => { const p = orbit(i); move(el, p.x, p.y); rects[i] = p; });
    }
    drift.t = t;
  }

  /* ---- Pages ---- */
  const files = new Map();
  function load(url) { // the next page, with its links made absolute because the address changes under it
    const key = strip(url);
    if (!files.has(key)) files.set(key, fetch(url.origin + url.pathname).then(r => { if (!r.ok) throw r.status; return r.text(); }).then(html => {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      if (!doc.body.dataset.l) throw 'not a page of this site';
      absolute(doc, url);
      return { l: doc.body.dataset.l, slug: doc.body.dataset.slug, doc };
    }).catch(e => { files.delete(key); throw e; }));
    return files.get(key);
  }
  function absolute(doc, url) {
    for (const [sel, attr] of [['a[href],link[rel=canonical]', 'href'], ['img[src],iframe[src],source[src]', 'src'], ['video[poster]', 'poster']])
      $$(sel, doc).forEach(e => e.setAttribute(attr, new URL(e.getAttribute(attr), url).href));
    $$('img[srcset]', doc).forEach(e => e.setAttribute('srcset', e.getAttribute('srcset').replace(/[^\s,]+(?= \d+w)/g, s => new URL(s, url).href)));
  }
  const ours = a => a && a.origin === location.origin && !a.target && /(\/|\.html)$/.test(a.pathname);
  const levelOf = (l, hash) => l === 'street' && hash === '#by-industry' ? 'map' : l === 'home' && hash === '#far' ? 'far' : l;
  const fromHash = hash => level === 'studio' && hash.length > 1 && /^#[a-z]+$/.test(hash) ? $(`.profile${hash}`, text) : null;

  let shown = { l: document.body.dataset.l, slug: document.body.dataset.slug }; // the page the current text came from
  const remember = () => history.replaceState({ ...history.state, y: scrollY }, '');

  /* Go to an address. how: 'push' for a click, 'replace', or 'pop' for back and forward. */
  async function visit(url, how) {
    const n = ++turn;
    let next = shown;
    if (strip(url) !== here) {
      try { next = await load(url); } catch { if (n === turn) location.href = url.href; return; }
      if (n !== turn) return;
    }
    if (how === 'push' && url.href !== location.href) { remember(); history.pushState({ inside: true }, '', url); }
    if (how === 'replace') history.replaceState(history.state, '', url);
    const same = strip(url) === here, l = levelOf(next.l, url.hash);
    here = strip(url);
    if (same && l === level) {
      const who = fromHash(url.hash);
      if (who) openSheet(who); else if (sheet.open) closeSheet(); else if (how === 'push') scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' });
      return;
    }
    if (sheet.open) closeSheet();
    if (!same) {
      const doc = next.doc;
      shown = next; source = $('.page', doc).innerHTML; document.title = doc.title;
      ['meta[name=description]', 'link[rel=canonical]', 'meta[name=theme-color][media*=light]', 'meta[name=theme-color][media*=dark]'].forEach(s => {
        const a = $(s), b = $(s, doc);
        if (a && b) a.replaceWith(b.cloneNode()); else if (b) document.head.append(b.cloneNode()); else a?.remove();
      });
      $$('.top nav a').forEach((a, i) => { const c = $$('.top nav a', doc)[i]?.getAttribute('aria-current'); c ? a.setAttribute('aria-current', c) : a.removeAttribute('aria-current'); });
    }
    await show(l, next.slug, n, how === 'pop' ? history.state?.y || 0 : 0);
    if (n !== turn) return;
    const who = fromHash(url.hash);
    if (who) { await wait(500); if (n === turn) openSheet(who); }
  }

  function fill() { // the text of the current page, with the parts that depend on the level
    text.innerHTML = level === 'far' ? `<main id="main" tabindex="-1"><p class="far">All ${N} projects are in that dot.</p></main>` : source;
    if (level === 'map') {
      $$('.tabs a', text).forEach((a, i) => i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
      labels.forEach(([title, x, y]) => {
        const h = document.createElement('h2');
        h.className = 'lab'; h.textContent = title; h.style.cssText = `left:${x}px;top:${y}px`;
        $('main', text).append(h);
      });
    }
    films(); tick();
  }

  /* ---- Silent videos play once, when they come on screen, unless the visitor paused them or prefers less motion ---- */
  const watch = new IntersectionObserver(seen => seen.forEach(({ target: v, isIntersecting }) => {
    if (!isIntersecting) v.pause();
    else if (!calm.matches && !v.held) v.play().catch(() => { }); // some phones refuse, for example to save battery: the button still works
  }), { threshold: .5 });
  function films() {
    watch.disconnect();
    $$('video', text).forEach(v => {
      const b = document.createElement('button'), say = () => { b.textContent = v.ended ? 'Replay' : v.paused ? 'Play' : 'Pause'; b.setAttribute('aria-label', `${b.textContent} video: ${v.getAttribute('aria-label')}`); };
      v.controls = false; v.muted = true;
      b.type = 'button'; b.onclick = () => { v.held = !v.paused; v.held ? v.pause() : v.play().catch(() => { }); };
      v.onplay = v.onpause = say; say();
      v.onended = () => { v.held = true; say(); };
      v.nextElementSibling.append(b);
      watch.observe(v);
    });
  }

  async function show(l, slug, n, y) {
    const came = level, was = slugNow;
    const swap = l === 'map' && came === 'street' || l === 'street' && came === 'map'; // same page, only the pictures regroup
    if (!swap) text.classList.add('leave');
    // jump the scroll and shift the pictures by the same amount, so nothing moves on screen
    const seen = tiles.map(t => t.getBoundingClientRect());
    root.classList.add('still');
    if (came === 'work' && l === 'street') { // back to the street at the project you left
      const g = plan.street(), r = g.at(slugs.indexOf(was));
      text.innerHTML = ''; document.body.dataset.l = l; sky.style.height = g.h + 'px';
      scrollTo(0, Math.max(0, r.y + r.h / 2 - innerHeight / 2));
    } else scrollTo(0, 0);
    const top = root.getBoundingClientRect().top;
    tiles.forEach((t, i) => { const r = seen[i]; move(t, r.left, r.top - top); if (level !== 'work') rects[i] = { ...rects[i], x: r.left, y: r.top - top }; });
    root.offsetWidth; root.classList.remove('still');
    if (l === 'work' && level === 'work') { // project to project: go up to the street first
      level = 'street'; place(false); await wait(520); if (n !== turn) return;
    }
    if (l === 'work') reels.forEach(r => { r.done = false; }); // a project's own page starts its showreel again
    level = l; slugNow = slug; document.body.dataset.l = l; settled = performance.now() + 1100;
    place(false);
    tiles.forEach((t, i) => t.classList.toggle('focus', l === 'work' && slugs[i] === slug));
    if (swap) { text.classList.remove('leave'); fill(); $('.tabs [aria-current]', text)?.focus({ preventScroll: true }); return; }
    await wait(l === 'home' ? 620 : 300); if (n !== turn) return;
    fill(); text.classList.remove('leave');
    if (y && l !== 'street') scrollTo(0, y);
    $('main', text).focus({ preventScroll: true });
  }

  /* ---- A designer's profile: the portrait on the card opens up into a sheet ---- */
  const cardOf = id => $(`[data-card="${id}"] img`, text);
  function unfold(id) { // both ends of the opening: the sheet cut down to the card's portrait, and the whole sheet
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
    await Promise.all(a.map(x => x.finished)).catch(() => { });
    if (!back) a.forEach(x => x.cancel());
    sheet.classList.remove('moving');
    return a;
  }
  async function openSheet(who) {
    const swap = sheet.open, id = who.id;
    if (swap && sheet.dataset.id === id) return;
    sheet.dataset.id = id; sheet.classList.remove('closing');
    if (swap && !calm.matches) await sheet.animate({ opacity: [1, 0] }, 140).finished;
    sheet.innerHTML = who.innerHTML; sheet.setAttribute('aria-label', $('h2', who).textContent); sheet.scrollTop = 0; tick();
    if (swap) { sheet.animate({ opacity: [0, 1] }, 260); $('.shut', sheet).focus({ preventScroll: true }); return; }
    root.style.setProperty('--eye', scrollY + innerHeight / 2 + 'px');
    const k = cardOf(id);
    sheet.showModal(); root.classList.add('under');
    if (k) k.style.visibility = 'hidden';
    await run(id);
    if (k) k.style.visibility = '';
  }
  async function closeSheet() {
    const id = sheet.dataset.id, k = cardOf(id);
    root.classList.remove('under');
    if (k) k.style.visibility = 'hidden';
    const a = await run(id, true);
    if (k) k.style.visibility = '';
    sheet.close(); a?.forEach(x => x.cancel()); sheet.classList.remove('closing');
    k?.closest('a').focus({ preventScroll: true });
  }
  const leave = () => history.state?.inside ? history.back() : visit(new URL(location.pathname, location), 'replace');
  sheet.oncancel = e => { e.preventDefault(); leave(); };
  sheet.onclick = e => { if (!sheet.classList.contains('moving') && (e.target === sheet || e.target.closest('.shut'))) leave(); };

  /* ---- Clicks, keys, and the way down from far out ---- */
  document.addEventListener('click', async e => {
    const copy = e.target.closest('[data-copy]');
    if (copy) {
      const s = $('span', copy);
      try { await navigator.clipboard.writeText(copy.dataset.copy); s.textContent = 'Copied'; } catch { s.textContent = 'Not copied'; }
      setTimeout(() => s.textContent = 'Copy', 1800);
      return;
    }
    const a = e.target.closest('a');
    if (!ours(a) || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const reel = level === 'work' && a.matches('.focus') && reels.find(r => r.t === a);
    if (reel) { flip(reel); return; } // on its own page the picture is the video
    if (a.matches('.home') && level === 'home') visit(new URL('#far', a.href), 'push'); // home, from home: one step further out
    else visit(new URL(a.href), sheet.contains(a) ? 'replace' : 'push');
  });
  document.addEventListener('pointerover', e => { const a = e.target.closest?.('a'); if (ours(a) && strip(a) !== here) load(new URL(a.href)).catch(() => { }); });
  addEventListener('popstate', () => visit(new URL(location.href), 'pop'));
  addEventListener('pagehide', remember);

  const steps = ['far', 'home', 'street', 'work'];
  function step(d) { // the - and + keys
    const k = steps[steps.indexOf(level) + d];
    if (!steps.includes(level) || !k) return;
    const to = { far: $('.home').href + '#far', home: $('.home').href, street: $('.top nav a').href, work: tiles[Math.max(0, slugs.indexOf(slugNow))].href }[k];
    visit(new URL(to), 'push');
  }
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (sheet.open) {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key], all = $$('.profile', text);
      if (d) visit(new URL('#' + all[(all.findIndex(p => p.id === sheet.dataset.id) + d + all.length) % all.length].id, location), 'replace');
    } else if (e.key === '-') step(-1);
    else if (e.key === '+' || e.key === '=') step(1);
  });
  addEventListener('wheel', e => {
    if (level !== 'far' || performance.now() < settled) return;
    pull = Math.max(0, pull + e.deltaY); if (pull > 160) { pull = 0; step(1); }
  }, { passive: true });
  addEventListener('touchstart', e => pull = e.touches[0].clientY, { passive: true });
  addEventListener('touchend', e => { if (level === 'far' && pull - e.changedTouches[0].clientY > 70) step(1); pull = 0; });
  sky.addEventListener('pointerover', e => hold = !!e.target.closest('.t'));
  sky.addEventListener('pointerleave', () => hold = false);
  sky.addEventListener('focusin', () => hold = true);
  sky.addEventListener('focusout', () => hold = false);
  addEventListener('resize', () => {
    if (W() === width && Math.abs(innerHeight - height) < 130) return; // a phone's address bar sliding away
    width = W(); height = innerHeight; place(true); if (level === 'map') fill();
  });

  function tick() {
    $$('[data-tz]').forEach(t => t.textContent = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: t.dataset.tz }).format());
  }

  /* ---- Start ---- */
  const moved = { '#contact': 'contact.html', '#capacity': 'contact.html', '#work': 'work/', '#services': 'services/' }; // sections of the old home page
  if (document.body.dataset.l === 'home' && moved[location.hash]) { location.replace(moved[location.hash]); return; }
  history.scrollRestoration = 'manual';
  absolute(document, new URL(location.href)); source = text.innerHTML;
  slugNow = document.body.dataset.slug;
  if (slugNow && document.body.dataset.l === 'work') {
    level = 'street'; place(true); sky.classList.add('ready'); // from its place on the street to the whole screen
    level = 'work'; tiles[slugs.indexOf(slugNow)].classList.add('focus'); place(!!history.state?.y);
  } else {
    level = levelOf(shown.l, location.hash); document.body.dataset.l = level;
    place(true); sky.classList.add('ready');
    if (level === 'map' || level === 'far') fill();
  }
  if (!$('figcaption button', text)) films();
  tick(); setInterval(tick, 10000);
  if (history.state?.y) scrollTo(0, history.state.y);
  document.fonts?.ready.then(() => { if (level !== 'work') place(true); if (level === 'map') fill(); }); // the headline may have changed height
  const who = fromHash(location.hash);
  if (who) wait(200).then(() => openSheet(who));
  requestAnimationFrame(drift);
})();
