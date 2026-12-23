/* Answer. One field runs the whole site: links fill it in, and every page is a reply to it.
   Words are matched to projects by hand-written rules. No model is called. */
dirs.answer = (() => {
  let root, main, input, turn = 0;
  const S = n => D.services.find(s => s.name === n).text;
  // test, what to call the match, text, projects
  const rules = [
    [/\b(ai|ml|llm|assistant|agents?|chatbot|copilot|gpt|machine learning)\b/, 'AI', S('AI product design'), ['agenteur', 'atriumhq', 'hirement']],
    [/\b(first version|mvp|scratch|new product|start-?up|founder|idea|zero|launch)\b/, 'first version', 'We’ve started from a founder’s idea several times. We agree on what the first version has to do, then design that.', ['showcase', 'hirement', 'nifty', 'gitmart']],
    [/\b(redesign|rebrand|refresh|live|existing|outdated|improve)\b/, 'redesign', 'We look at what’s live first, then redesign it in pieces your team can ship.', ['giftly', 'soax', 'housinganywhere']],
    [/\b(design systems?|components?|tokens?|library|storybook|consisten\w*)\b/, 'design system', S('Design systems'), ['atriumhq', 'seated', 'giftly']],
    [/\b(audit|review|usability|conversion|drop.?off)\b/, 'audit', S('UX audit'), ['giftly', 'housinganywhere']],
    [/\b(prototypes?|concepts?|sprint|demo|pitch)\b/, 'prototype', S('Rapid prototyping'), ['impulse', 'flex', 'solyd']],
    [/\b(research|interviews?|strategy|discovery|roadmap)\b/, 'research', S('Product strategy'), ['showcase', 'synchro']],
    [/\b(embedded|monthly|month|ongoing|freelance\w*|hire a designer|team member)\b/, 'by the month', S('Embedded designer'), ['giftly', 'nifty']],
    [/\b(web ?sites?|landing|marketing|brand|logo)\b/, 'website', S('Brand & marketing sites'), ['soax', 'method', 'atriumhq']],
    [/\b(mobile|ios|android|iphone|apps?)\b/, 'mobile app', 'We design for iOS and Android. The two COVID-19 apps we did had to work for everyone from teenagers to retirees.', ['covid-apps', 'corner-table', 'synchro', 'flex']],
    [/\b(hiring|hr|recruit\w*|candidates?|jobs?)\b/, 'hiring', 'We’ve designed three hiring products.', ['agenteur', 'hirement', 'showcase']],
    [/\b(music|concerts?|events?|tickets?|artists?)\b/, 'events', 'We’ve worked on concert ticketing and on finding events nearby.', ['seated', 'synchro']],
    [/\b(health\w*|medical|dental|fitness|gym|wellness|public)\b/, 'health', 'Our health work goes from public exposure apps to gyms and dental practices.', ['covid-apps', 'flex', 'method']],
    [/\b(shop\w*|e-?commerce|store|gifts?|cashback|marketplace|retail)\b/, 'commerce', 'We’ve designed marketplaces, gift cards and a cashback game.', ['giftly', 'solyd', 'gitmart']],
    [/\b(sales|b2b|saas|dashboards?|analytics|crm)\b/, 'B2B SaaS', 'A lot of our work is B2B software that people keep open all day.', ['atriumhq', 'nifty', 'impulse', 'ring4']],
    [/\b(developers?|data|proxy|code|api|devtools?)\b/, 'developer tools', 'We’ve designed for people who buy and sell code, and for people who collect data.', ['soax', 'gitmart']],
    [/\b(housing|rent\w*|property|restaurants?|bars?|hotels?|travel)\b/, 'housing and hospitality', 'We’ve worked on renting a home before you arrive, and on finding good bars and restaurants.', ['housinganywhere', 'corner-table']],
    [/\b(translat\w*|chat|messag\w*|phone|tasks?|productivity)\b/, 'productivity', 'We’ve designed tools for project teams, translators and companies with a lot of phone lines.', ['nifty', 'tbsj', 'ring4']],
  ];
  const eggs = [
    [/logo.*bigger|bigger.*logo/, () => { root.classList.toggle('bigger'); return root.classList.contains('bigger') ? 'Done. Ask again to put it back.' : 'Back to normal.'; }],
    [/make it pop|more pop/, () => { document.body.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.012)' }, { transform: 'scale(1)' }], { duration: 500, easing: 'ease-out' }); return 'It popped.'; }],
    [/are you (an? )?(ai|human|real|bot)|who are you/, () => 'This field is a list of words and the pages they lead to. The people who answer email are Illia, Dmytro and Niia.'],
    [/^(hi|hello|hey|hola|привіт)\b/, () => 'Hello. What are you working on?'],
    [/lorem/, () => 'Dolor sit amet. We try to design with your real text, because it’s never the same length.'],
    [/line|macron|the o\b/, () => 'The bar over the O is there because the name starts with “over”.'],
    [/price|pricing|cost|budget|how much|rates?\b/, () => `It depends on the project. Write to us with a few lines about it and Illia will reply.${mail()}`],
  ];
  const asks = ['An AI product people can check', 'A first version, from scratch', 'A redesign of something that’s live', 'A design system for our engineers', 'A mobile app'];
  const id = q => q.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9а-яіїєґ]+/g, '-').replace(/^-|-$/g, '');
  const chip = c => `<a class="chip" href="#answer-work-${c.slug}">${img(c.thumb, '', `style="object-position:${c.pos}"`)}${c.client}</a>`;
  const card = c => `<a class="card" href="#answer-work-${c.slug}">${img(c.frames[0], c.client, `style="object-position:${c.frames[0][3]}"`)}<b>${c.client}</b><span>${c.title}</span></a>`;
  const cards = l => `<div class="cards">${l.map(card).join('')}</div>`;
  const line = c => `<li><a href="#answer-work-${c.slug}">${img(c.thumb, '', `style="object-position:${c.pos}"`)}<b>${c.client}</b><span>${c.title}</span></a></li>`;
  function reply(q) {
    const t = q.toLowerCase().replace(/’/g, "'");
    for (const [re, f] of eggs) if (re.test(t)) return `<p class="say">${f()}</p>`;
    const named = D.cases.find(c => t.includes(c.client.toLowerCase()) || t.includes(c.slug.replace(/-/g, ' ')));
    if (named) return caseView(named);
    const hits = rules.filter(r => r[0].test(t));
    if (!hits.length) return `<p class="say">We don’t have a page about that. Ask a person instead.</p>${mail()}<p class="dim">Or try one of these.</p>${suggest()}`;
    const score = {}; hits.forEach((h, i) => h[3].forEach((s, k) => score[s] = (score[s] || 0) + 10 - k - i * .1));
    const list = Object.keys(score).sort((a, b) => score[b] - score[a]).slice(0, 4).map(bySlug);
    return `<p class="say">${hits.slice(0, 2).map(h => h[2]).join(' ')}</p><p class="dim">Closest projects: ${list.map(chip).join(' ')}</p>${cards(list)}<p class="why">Matched on ${hits.map(h => h[1]).join(', ')}.</p><p class="dim">Want to talk about yours?</p>${mail()}`;
  }
  const suggest = () => `<ul class="asks">${asks.map(a => `<li><a href="#answer-ask-${id(a)}">${a}</a></li>`).join('')}</ul>`;
  const caseView = c => `<h1 class="say">${c.title}</h1><p class="sub">${c.summary}</p>${img(c.cover, c.client, 'class="wide"')}<dl class="facts">${facts(c)}</dl>${blocks(c)}<p class="dim">Next: ${chip(after(c))}</p>`;
  const pages = {
    home: ['', () => `<h1 class="say">Overspace is an AI-first product design agency in New York and Barcelona. We use AI to make things faster, and senior designers decide what’s ready.</h1><p class="dim">Recently: ${['giftly', 'atriumhq', 'agenteur', 'soax'].map(s => chip(bySlug(s))).join(' ')}</p><h2 class="q">What are you working on?</h2>${suggest()}${cards(D.cases.slice(0, 4))}`],
    work: ['Show me the work', () => `<p class="say">Here are all ${D.cases.length} projects. You can also type an industry or a platform below.</p><ul class="lines">${D.cases.map(line).join('')}</ul>`],
    services: ['What do you do?', () => `<p class="say">We design digital products, from the first sketch to the system behind it. Your engineers build them.</p><dl class="defs">${D.services.map(s => `<div><dt>${s.name}</dt><dd>${s.text}</dd></div>`).join('')}</dl>`],
    studio: ['Who works there?', () => `<p class="say">Three senior designers. The people on the first call are the ones who design your product.</p>${D.team.map(t => `<article>${img(t.photo, t.name)}<div><h2>${t.name}</h2><p class="dim">${t.role.split(' · ')[1]}, ${t.city}</p><p>${t.about.join(' ')}</p></div></article>`).join('')}`],
    contact: ['How do I reach you?', () => `<p class="say">By email. Illia usually answers.</p>${mail()}<p class="dim">We’re fully booked right now. The next opening is mid-January.</p>${clocks()}`],
  };
  const words = el => { el.innerHTML = el.innerHTML.replace(/(<[^>]+>)|(\S+)/g, (m, tag, w) => tag || `<span class="w">${w}</span>`); $$('.w', el).forEach((w, i) => w.style.animationDelay = i * 16 + 'ms'); };
  async function type(text, n) { // the field shows the question this page answers
    if (document.activeElement === input && input.value === text) return;
    if (calm.matches || !text) { input.value = text; return; }
    input.value = ''; for (const ch of text) { if (n !== turn) return; input.value += ch; await wait(260 / text.length); }
  }
  let asked = '';
  async function show(p, s, { first }) {
    const n = ++turn; let q, body;
    if (p === 'ask') { q = id(asked) === s ? asked : asks.find(a => id(a) === s) || decodeURIComponent(s).replace(/-/g, ' '); body = () => reply(q); }
    else if (p === 'work' && bySlug(s)) { const c = bySlug(s); q = `Tell me about ${c.client}`; body = () => caseView(c); }
    else [q, body] = pages[p] || pages.home;
    asked = '';
    if (!first) { main.classList.add('leave'); await Promise.all([type(q, n), wait(240)]); if (n !== turn) return; }
    else input.value = q;
    main.innerHTML = body(); main.classList.remove('leave'); scrollTo(0, first ? 0 : $('.top', root).offsetTop);
    $$('.say', main).slice(0, 1).forEach(e => { if (!$('button', e)) words(e); });
    const lead = Math.min(700, $$('.w', main).length * 16);
    [...main.children].forEach((e, i) => { if (i) { e.classList.add('in'); e.style.animationDelay = lead * .6 + i * 70 + 'ms'; } });
    tick(); if (document.activeElement !== input) main.focus({ preventScroll: true });
  }
  return {
    mount(app) {
      app.innerHTML = `<div class="top"><a class="home" href="#answer" aria-label="Overspace home"><i class="mark"></i></a><nav aria-label="Main"><a href="#answer-work">Work</a><a href="#answer-services">Services</a><a href="#answer-studio">Studio</a><a href="#answer-contact">Contact</a></nav></div><main tabindex="-1"></main><form><label class="vh" for="ask">Ask about our work</label><input id="ask" autocomplete="off" placeholder="Say what you’re building" maxlength="120"><button aria-label="Ask"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M8 14V2M3 7l5-5 5 5"/></svg></button></form>`;
      root = app; main = $('main', app); input = $('#ask', app);
      input.onfocus = () => input.select();
      $('form', app).onsubmit = e => {
        e.preventDefault(); const q = input.value.trim(); if (!id(q)) return;
        const page = Object.keys(pages).find(k => k !== 'home' && (id(q) === k || q === pages[k][0]));
        const h = page ? '#answer-' + page : '#answer-ask-' + id(q); asked = q;
        if (decodeURIComponent(location.hash) === h) show('ask', id(q), {}); else location.hash = h;
      };
    },
    unmount() { turn++; root.classList.remove('bigger'); }, show,
    key(e) { if (e.key === '/') { e.preventDefault(); input.focus(); } },
  };
})();
