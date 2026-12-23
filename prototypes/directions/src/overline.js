/* Overline. The bar of the Ō is a real element: it rests over the current nav item,
   sweeps down the viewport to reveal the next page, then settles over the new item. */
dirs.overline = (() => {
  let root, page, bar, busy, queued, apart = false;
  const tile = (c, cls) => `<a class="tile ${cls}" href="#overline-work-${c.slug}"><span class="cap"><b>${c.client}</b> <span>${c.title}</span></span><span class="film" style="--n:${c.frames.length}">${c.frames.map((f, i) => img(f, i ? '' : c.client, `style="object-position:${f[3]}" class="${i ? '' : 'on'}" ${i ? 'loading="lazy"' : ''}`)).join('')}</span></a>`;
  const span = ['w7', 'w5', 'w4', 'w4', 'w4', 'w5', 'w7'];
  const grid = list => `<div class="grid">${list.map((c, i) => tile(c, span[i % 7])).join('')}</div>`;
  const foot = `<footer><p>Overspace<br>New York and Barcelona</p>${mail()}</footer>`;
  const views = {
    home: () => `<header class="lead"><h1>AI-first product design, with human judgment.</h1><p>We use AI to make prototypes, imagery and components faster. Senior designers decide what to build and when it’s ready.</p></header>${grid(D.cases.slice(0, 7))}<p class="more"><a href="#overline-work">All ${D.cases.length} projects</a></p>
      <section class="duo"><h2>What we do</h2><ul class="rows">${D.services.map(s => `<li><h3>${s.name}</h3><p>${s.text}</p></li>`).join('')}</ul></section>
      <section class="duo"><h2>From clients</h2><div>${D.quotes.slice(0, 2).map(q => `<blockquote><p>${q.quote}</p><footer>${q.name}, ${q.role}</footer></blockquote>`).join('')}</div></section>${foot}`,
    work: () => `<header class="lead"><h1>Work</h1><p>${D.cases.length} projects. Move across a picture to see more screens from it.</p></header>${grid(D.cases)}${foot}`,
    case: c => `<header class="lead"><h1>${c.title}</h1><p>${c.summary}</p></header>${img(c.cover, c.client, 'class="cover"')}<dl class="facts">${facts(c)}</dl>${stats(c)}${blocks(c)}<a class="next" href="#overline-work-${after(c).slug}"><span>Next</span><b>${after(c).title}</b></a>${foot}`,
    services: () => `<header class="lead"><h1>Services</h1><p>We design the product. Your engineers build it, from files and components they can use.</p></header><ul class="rows wide">${D.services.map(s => `<li><h2>${s.name}</h2><p>${s.text}</p><p class="chips">${s.chips.join(', ')}</p></li>`).join('')}</ul><section class="duo"><h2>How a project goes</h2><ul class="rows">${D.process.map(s => `<li><h3>${s.name}</h3><p>${s.text}</p></li>`).join('')}</ul></section>${foot}`,
    studio: () => `<header class="lead"><h1>Studio</h1><p>The people you meet on the first call are the ones who design your product, from research to launch.</p></header><div class="team">${D.team.map(t => `<article>${img(t.photo, t.name)}<h2>${t.name}</h2><p class="dim">${t.role.split(' · ')[1]}, ${t.city}</p>${t.about.map(p => `<p>${p}</p>`).join('')}</article>`).join('')}</div>${foot}`,
    contact: () => `<header class="lead"><h1>Tell us what you’re working on.</h1><p>Illia usually answers. We’re fully booked right now and the next opening is mid-January.</p></header><div class="big">${mail()}</div>${clocks()}`,
  };
  const html = (p, s) => p === 'work' && bySlug(s) ? views.case(bySlug(s)) : (views[p] || views.home)();
  function rest() { // where the bar sits when nothing moves: over the current nav item, or over the ring
    const a = $('nav a[aria-current]', root), m = $('.home .ring', root), r = (a || m).getBoundingClientRect(), k = a ? 0 : r.width * .31;
    return { left: r.left + k, top: a ? r.top + 8 : r.top, width: r.width - 2 * k, height: a ? 2.5 : 3.5 };
  }
  const css = b => ({ left: b.left + 'px', top: b.top + 'px', width: b.width + 'px', height: b.height + 'px' });
  const settle = () => { if (!busy && bar) Object.assign(bar.style, css(rest())); };
  async function move(b, ms) { const a = bar.animate([css(bar.getBoundingClientRect()), css(b)], { duration: calm.matches ? 0 : ms, easing: EASE }); Object.assign(bar.style, css(b)); await a.finished.catch(() => { }); }
  async function show(p, s, { first }) {
    if (busy) { queued = [p, s]; return; }
    const old = page, y0 = old.getBoundingClientRect().top;
    const next = document.createElement('main'); next.tabIndex = -1; next.innerHTML = html(p, s);
    if (first) { old.replaceWith(next); page = next; requestAnimationFrame(settle); document.fonts?.ready.then(settle); return; }
    busy = true;
    const head = $('.top', root);
    Object.assign(old.style, { position: 'fixed', left: 0, right: 0, top: y0 + 'px', zIndex: 0 });
    next.style.cssText = 'position:relative;z-index:1;background:#fff;min-height:100vh';
    old.after(next); scrollTo(0, $('#switch').offsetHeight); page = next;
    const hb = head.getBoundingClientRect().bottom, H = innerHeight, top = next.getBoundingClientRect().top;
    next.style.clipPath = 'inset(0 0 100% 0)';
    await move({ left: 0, top: hb, width: innerWidth, height: 3 }, 320);
    const o = { duration: calm.matches ? 0 : 620, easing: 'cubic-bezier(.6,0,.2,1)' }, clip = y => `inset(0 0 calc(100% - ${Math.max(0, y - top)}px) 0)`;
    const a = next.animate([{ clipPath: clip(hb) }, { clipPath: clip(H) }], o);
    bar.animate([{ top: hb + 'px' }, { top: H + 'px' }], o); bar.style.top = H + 'px';
    await a.finished.catch(() => { });
    if (!root.isConnected) return;
    old.remove(); next.removeAttribute('style'); next.focus({ preventScroll: true });
    const r = rest(); Object.assign(bar.style, { left: r.left + 'px', width: r.width + 'px', top: r.top - 14 + 'px', height: r.height + 'px' });
    bar.animate([{ opacity: 0 }, { opacity: 1 }], 200); await move(r, 240);
    busy = false;
    if (queued) { const q = queued; queued = null; show(...q, {}); }
  }
  /* Hold the space bar: everything on screen drifts apart. */
  function spread(on) {
    if (on === apart || calm.matches) return; apart = on;
    const cx = innerWidth / 2, cy = innerHeight / 2;
    $$('.tile,.lead>*,.rows li,.duo>h2,blockquote,.cover,.facts>div,.stats>div,.blk>h2,.txt,figure,article,.next,.mail,.more', page).forEach(e => {
      if (!on) { e.style.transform = ''; return; }
      const r = e.getBoundingClientRect(); if (r.bottom < -300 || r.top > innerHeight + 300) return;
      e.style.transition = 'transform 1.1s cubic-bezier(.2,.7,.2,1)';
      e.style.transform = `translate(${(r.left + r.width / 2 - cx) * .22}px,${(r.top + r.height / 2 - cy) * .3}px) scale(.8)`;
    });
    root.classList.toggle('apart', on);
  }
  let timer = 0; // a short press still scrolls the page, like the space bar always does
  const up = e => { if (e.key !== ' ' || !timer) return; clearTimeout(timer); timer = 0; if (apart) spread(false); else scrollBy({ top: innerHeight * .85 * (e.shiftKey ? -1 : 1), behavior: 'smooth' }); }, off = () => { clearTimeout(timer); timer = 0; spread(false); };
  return {
    mount(app) {
      busy = false; queued = null; apart = false;
      app.innerHTML = `<div class="top"><a class="home" href="#overline" aria-label="Overspace home"><i class="ring"></i></a><nav aria-label="Main"><a href="#overline-work">Work</a><a href="#overline-services">Services</a><a href="#overline-studio">Studio</a><a href="#overline-contact">Contact</a></nav><p class="status"><i class="dot"></i>Booking mid-January</p></div><main></main><i class="bar"></i>`;
      root = app; page = $('main', app); bar = $('.bar', app);
      app.onpointermove = e => { // the line over a picture is its timeline
        const f = e.target.closest?.('.film'); if (!f || e.pointerType === 'touch') return;
        const r = f.getBoundingClientRect(), n = f.children.length, i = Math.min(n - 1, Math.max(0, Math.floor((e.clientX - r.left) / r.width * n)));
        [...f.children].forEach((c, k) => c.classList.toggle('on', k === i)); f.parentNode.style.setProperty('--i', i); f.parentNode.style.setProperty('--n', n);
      };
      addEventListener('resize', settle); addEventListener('scroll', settle, { passive: true }); addEventListener('keyup', up); addEventListener('blur', off);
    },
    unmount() { root.onpointermove = null; removeEventListener('resize', settle); removeEventListener('scroll', settle); removeEventListener('keyup', up); removeEventListener('blur', off); },
    show,
    key(e) { if (e.key !== ' ' || calm.matches || e.target.closest('button')) return; e.preventDefault(); if (!e.repeat && !timer) timer = setTimeout(() => spread(true), 240); },
  };
})();
