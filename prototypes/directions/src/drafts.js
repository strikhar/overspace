/* Drafts. One number, --f, says how finished the page is (0 sketch, .5 wireframe, 1 final).
   CSS draws every element from it. The slider sets it, and so does every page change. */
dirs.drafts = (() => {
  let root, main, range, cur = {}, turn = 0, box;
  const pic = (im, alt, cls = '', pos = 'center') => `<span class="pic ${cls}" style="aspect-ratio:${im[1]}/${im[2]}">${img(im, alt, `style="object-position:${pos}"`)}</span>`;
  const row = (c, cls = '') => `<a class="proj ${cls}" href="#drafts-work-${c.slug}">${pic(c.cover, c.client, 'crop', c.pos)}<h3>${c.title}</h3><p>${c.client}${c.year ? ', ' + c.year : ''}</p></a>`;
  const line = c => `<li><a href="#drafts-work-${c.slug}"><b>${c.client}</b><span>${c.title}</span><i>${c.year}</i></a></li>`;
  const foot = () => `<footer class="foot"><h2>Working on something?</h2><div>${mail()}<p>We’re fully booked right now. The next opening is mid-January.</p></div></footer>`;
  const views = {
    home: () => `<header class="lead"><h1>AI-first product design, with human judgment</h1><p class="note">We make drafts quickly with AI. Then a senior designer goes through them and decides what’s worth finishing.</p></header>
      <div class="feature">${row(D.cases[0], 'big')}${row(D.cases[1])}${row(D.cases[7])}${row(D.cases[2])}${row(D.cases[6])}</div>
      <section class="split"><h2>More projects</h2><ul class="list">${D.cases.filter((c, i) => ![0, 1, 2, 6, 7].includes(i)).slice(0, 8).map(line).join('')}<li><a href="#drafts-work"><b>See all ${D.cases.length}</b></a></li></ul></section>
      <section class="quote"><blockquote><p>${D.quotes[1].quote}</p><footer>${D.quotes[1].name}, ${D.quotes[1].role}</footer></blockquote></section>${foot()}`,
    work: () => `<header class="lead"><h1>Work</h1><p class="note">${D.cases.length} projects, from public health to concert tickets.</p></header><div class="feature even">${D.cases.map(c => row(c)).join('')}</div>${foot()}`,
    case: c => `<header class="lead"><h1>${c.title}</h1><p class="note">${c.summary}</p></header>${pic(c.cover, c.client, 'hero', c.pos)}<dl class="facts">${facts(c)}</dl>${stats(c)}${blocks(c)}<a class="next" href="#drafts-work-${after(c).slug}"><p>Next project</p><h2>${after(c).title}</h2></a>${foot()}`,
    services: () => `<header class="lead"><h1>Services</h1><p class="note">We design the product. Your engineers build it.</p></header><div class="svc">${D.services.map(s => `<section><h2>${s.name}</h2><p>${s.text}</p></section>`).join('')}</div><section class="split"><h2>How a project goes</h2><ul class="list steps">${D.process.map(s => `<li><b>${s.name}</b><span>${s.text}</span></li>`).join('')}</ul></section>${foot()}`,
    studio: () => `<header class="lead"><h1>Studio</h1><p class="note">The people you meet on the first call are the ones who design your product, from research to launch.</p></header>${D.team.map(t => `<section class="person">${pic(t.photo, t.name)}<div><h2>${t.name}</h2><p>${t.role.split(' · ')[1]}, ${t.city}</p>${t.about.map(p => `<p>${p}</p>`).join('')}</div></section>`).join('')}${foot()}`,
    contact: () => `<header class="lead"><h1>Tell us what you’re working on</h1><p class="note">A few lines are enough. Illia usually answers.</p></header><section class="reach">${mail()}${clocks()}<p>We’re fully booked right now. The next opening is mid-January.</p></section>`,
  };
  const briefs = {
    home: ['Someone opens this between two calls. They should leave knowing what we do, that people make the decisions, and one project close to theirs.', 'Show the work early. Keep it quiet. No stock photos of laptops, except our own.'],
    work: ['List every project. A visitor will only open one or two, so the pictures have to help them choose.'],
    services: ['Say what we sell in words a founder would use. Say that we don’t build the code.'],
    studio: ['Three people, real photos, what each of them is good at.'],
    contact: ['Make the email address easy to find, copy and remember. Say when we’re free.'],
  };
  function wrap() { // text runs get a span, so a sketch can draw them as pencil lines
    $$('p,li,dd,dt,figcaption,.list span,.list b,.list i', main).forEach(e => { if (e.closest('.mail') || e.children.length && $('a,button,time,span,b', e)) return; e.innerHTML = `<span class="ln">${e.innerHTML}</span>`; });
  }
  const setF = v => { root.style.setProperty('--f', Math.max(0, v) / 100); range.value = v; range.setAttribute('aria-valuetext', v < -4 ? 'Brief' : v < 25 ? 'Sketch' : v < 75 ? 'Wireframe' : 'Final'); root.classList.toggle('brief', v < -4); $$('.stops button', root).forEach(b => b.classList.toggle('on', Math.abs(b.value - v) < 26)); };
  async function show(p, s, { first }) {
    const n = ++turn, c = p === 'work' && bySlug(s); if (!views[p]) p = 'home';
    root.classList.remove('drag');
    if (!first) { setF(0); await wait(330); if (n !== turn) return; }
    main.innerHTML = c ? views.case(c) : views[p](); wrap(); tick(); cur = { p, c };
    const b = c ? [c.client + '. ' + c.blocks[0].title + '.', ...c.blocks[0].paras] : [...briefs[p]];
    $('.sheet', root).innerHTML = `<p>Brief</p>${b.map(t => `<p>${t}</p>`).join('')}`;
    scrollTo(0, first ? 0 : $('.top', root).offsetTop); if (!first) main.focus({ preventScroll: true });
    if (first) { root.classList.add('drag'); setF(0); root.offsetWidth; root.classList.remove('drag'); }
    await wait(120); if (n !== turn) return; setF(50); await wait(420); if (n !== turn) return; setF(100);
  }
  const inspect = e => { // R: redlines
    if (!root.classList.contains('red')) return;
    const t = e.target.closest('.pic,h1,h2,h3,p,dt,dd,li,button,a'); if (!t || t.closest('.tool')) { box.hidden = true; return; }
    const r = t.getBoundingClientRect(), f = getComputedStyle(t); box.hidden = false;
    Object.assign(box.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    box.firstChild.textContent = `${Math.round(r.width)} × ${Math.round(r.height)}` + (t.matches('.pic') ? '' : `, ${f.fontFamily.split(',')[0].replace(/"/g, '')} ${Math.round(parseFloat(f.fontSize))}/${Math.round(parseFloat(f.lineHeight))}`);
  };
  return {
    mount(app) {
      app.innerHTML = `<div class="top"><a class="home" href="#drafts" aria-label="Overspace home"><i class="mark"></i></a><nav aria-label="Main"><a href="#drafts-work">Work</a><a href="#drafts-services">Services</a><a href="#drafts-studio">Studio</a><a href="#drafts-contact">Contact</a></nav></div><main tabindex="-1"></main><aside class="sheet"></aside><div class="tool"><input type="range" min="-20" max="100" value="100" aria-label="How finished this page looks"><div class="stops"><button value="0">Sketch</button><button value="50">Wireframe</button><button value="100" class="on">Final</button></div></div><div class="box" hidden><span></span></div>`;
      root = app; main = $('main', app); range = $('.tool input', app); box = $('.box', app);
      range.oninput = () => { turn++; root.classList.add('drag'); setF(+range.value); };
      range.onchange = () => { root.classList.remove('drag'); const v = +range.value; if (v < 0) setF(v < -9 ? -20 : 0); };
      $('.stops', app).onclick = e => { if (e.target.value) { turn++; root.classList.remove('drag'); setF(+e.target.value); } };
      app.onpointermove = inspect;
    },
    unmount() { turn++; root.onpointermove = null; root.className = ''; root.removeAttribute('style'); }, show,
    key(e) { if (e.key === 'r') { root.classList.toggle('red'); box.hidden = true; } },
  };
})();
