#!/usr/bin/env python3
"""
Builds the Overspace site from scripts/content.py.

    python3 scripts/build.py

Writes: index.html, studio.html, work/index.html, work/<slug>.html
No dependencies beyond the Python standard library.
"""
import html
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import content as C  # noqa: E402

def E(s):
    """Escape for HTML and turn straight apostrophes into typographic ones."""
    return html.escape(str(s), quote=True).replace("&#x27;", "\u2019")
ARROW = '<svg class="arrow" width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M1 7h12M8 2l5 5-5 5" stroke="currentColor" stroke-width="1.5"/></svg>'
ARROW_UR = '<svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true"><path d="M5 17L17 5M8 5h9v9" stroke="currentColor" stroke-width="1.6"/></svg>'


def lines(*parts, d=0):
    """Pre-split headline: each part is a line that slides up from a mask."""
    out = []
    for i, p in enumerate(parts):
        out.append(f'<span class="line"><span style="--i:{i}">{p}</span></span>')
    return "".join(out)


def mailto(subject):
    from urllib.parse import quote
    return f"mailto:{C.SITE['email']}?subject={quote(subject)}"


# ---------------------------------------------------------------------------
# Shared chrome
# ---------------------------------------------------------------------------
def head(title, desc, r, path, og=None):
    og_img = f"{C.SITE['url']}/{og or C.SITE['og_image']}"
    url = f"{C.SITE['url']}/{path}".replace("/index.html", "/")
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{E(title)}</title>
<meta name="description" content="{E(desc)}">
<link rel="canonical" href="{url}">
<meta name="theme-color" content="#f3f2ee" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0a0a0b" media="(prefers-color-scheme: dark)">
<meta property="og:title" content="{E(title)}">
<meta property="og:description" content="{E(desc)}">
<meta property="og:type" content="website">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{og_img}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{E(title)}">
<meta name="twitter:description" content="{E(desc)}">
<meta name="twitter:image" content="{og_img}">
<link rel="icon" type="image/png" sizes="32x32" href="{r}favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="{r}favicon-16x16.png">
<link rel="apple-touch-icon" href="{r}apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,300;0,6..72,400;1,6..72,300&family=Inter+Tight:wght@400;500;600&family=JetBrains+Mono:wght@500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{r}assets/css/site.css">
<script>document.documentElement.classList.add('js')</script>
</head>
"""


def nav(r, current):
    def link(href, label, key):
        cur = ' aria-current="page"' if key == current else ""
        return f'<a href="{r}{href}"{cur}>{label}</a>'
    return f"""<a class="skip" href="#main">Skip to content</a>
<header class="nav">
  <a class="brand" href="{r}index.html" aria-label="Overspace — home"><span class="brand__mark" aria-hidden="true"></span>Overspace</a>
  <nav class="nav__links" aria-label="Primary">
    {link("work/index.html", "Work", "work")}
    {link("studio.html", "Studio", "studio")}
    {link("index.html#capacity", "Availability", "_")}
    {link("index.html#contact", "Contact", "_")}
  </nav>
  <div class="nav__right">
    <a class="status" href="{r}index.html#capacity"><span class="status__dot" aria-hidden="true"></span><span class="status__full" data-cap="status-full">At capacity</span><span class="status__short" data-cap="status-short">At capacity</span></a>
    <button class="nav__burger" type="button" aria-label="Menu" aria-expanded="false" aria-controls="menu"><span></span></button>
  </div>
</header>
<div class="menu" id="menu">
  <nav aria-label="Mobile">
    <a class="menu__link" href="{r}index.html">Home</a>
    <a class="menu__link" href="{r}work/index.html">Work</a>
    <a class="menu__link" href="{r}studio.html">Studio</a>
    <a class="menu__link" href="{r}index.html#contact">Contact</a>
  </nav>
  <a class="label" href="mailto:{C.SITE['email']}">{C.SITE['email']}</a>
</div>
"""


def cta(r):
    return f"""<section class="cta" id="contact">
  <canvas class="stars" data-mode="drift" data-density="0.00008" aria-hidden="true"></canvas>
  <div class="wrap" style="position:relative">
    <p class="label reveal">Start a project</p>
    <h2 class="cta__big split" style="margin-top:28px">{lines("Let&rsquo;s build", "what&rsquo;s <em>next.</em>")}</h2>
    <div class="reveal" style="--d:.2s">
      <a class="cta__mail" href="{mailto('New project — Overspace')}"><span class="circle">{ARROW_UR}</span><span class="link-u">{C.SITE['email']}</span></a>
      <p class="muted" style="margin-top:20px;max-width:34em">We take on <span data-cap="per-month">4</span> projects a month. <span data-cap-full>We&rsquo;re fully booked right now &mdash; write anyway and we&rsquo;ll hold you a spot for <span data-cap="next">February</span>.</span><span data-cap-open hidden>We have <span data-cap="open">1</span> open this month.</span></p>
    </div>
  </div>
</section>
"""


def footer(r):
    clocks = "".join(f'<li class="clock"><span>{E(c["name"])}</span><b data-tz="{c["tz"]}">--:--</b></li>' for c in C.CITIES)
    work = "".join(f'<li><a href="{r}work/{c["slug"]}.html">{E(c.get("name", c["client"]))}</a></li>' for c in C.CASES[:6])
    return f"""<footer class="footer">
  <div class="wrap">
    <div class="footer__grid">
      <div class="footer__col"><h4 class="label">Studio</h4><ul><li><a href="{r}work/index.html">Work</a></li><li><a href="{r}studio.html">About &amp; team</a></li><li><a href="{r}index.html#capacity">Availability</a></li><li><a href="{r}llms.txt">llms.txt</a></li></ul></div>
      <div class="footer__col"><h4 class="label">Selected work</h4><ul>{work}</ul></div>
      <div class="footer__col"><h4 class="label">Local time</h4><ul>{clocks}</ul></div>
      <div class="footer__col"><h4 class="label">Contact</h4><ul><li><a href="mailto:{C.SITE['email']}">{C.SITE['email']}</a></li><li><a href="https://chatgpt.com/?q=What+is+Overspace+%28overspace.co%29%3F" target="_blank" rel="noopener">Ask ChatGPT</a></li><li><a href="https://claude.ai/new?q=What+is+Overspace+%28overspace.co%29%3F" target="_blank" rel="noopener">Ask Claude</a></li></ul></div>
    </div>
    <div class="footer__base label"><span>&copy; 2026 Overspace. Product design studio.</span><span>New York &middot; Berlin &middot; Athens</span></div>
  </div>
</footer>
<div class="veil" aria-hidden="true"></div>
<script src="{r}assets/js/site.js" defer></script>
</body>
</html>
"""


def tint_style(c):
    return f'--pos:{c.get("pos", "center")}'


def live(c, r, mode="view", eager=False):
    """A living thumbnail: frames crossfade with a slow drift; hover scrubs."""
    out = []
    for k, (src, pos) in enumerate(c["frames"]):
        cls = "live__frame" + (" is-active" if k == 0 else "")
        if src.endswith((".mp4", ".webm")):
            out.append(f'<video class="{cls}" style="object-position:{pos}" src="{r}{src}" muted loop playsinline preload="metadata"></video>')
        else:
            load = "eager" if (eager and k == 0) else "lazy"
            out.append(f'<img class="{cls}" style="object-position:{pos}" src="{r}{src}" alt="" loading="{load}" decoding="async">')
    bars = "".join("<i><b></b></i>" for _ in c["frames"])
    return f'<div class="live" data-live="{mode}">{"".join(out)}<div class="live__bars" aria-hidden="true">{bars}</div></div>'


def reel(r):
    frames = []
    for k, c in enumerate(C.CASES):
        src, pos = c["frames"][0]
        cls = "live__frame" + (" is-active" if k == 0 else "")
        frames.append(f'<img class="{cls}" style="object-position:{pos}" src="{r}{src}" alt="" loading="{"eager" if k < 2 else "lazy"}" decoding="async" data-caption="{E(c.get("name", c["client"]))}" data-sub="{E(c["industry"])}" data-href="{r}work/{c["slug"]}.html">')
    bars = "".join("<i><b></b></i>" for _ in C.CASES)
    return f'''<a class="reel live" data-live="reel" href="{r}work/{C.CASES[0]["slug"]}.html" data-cursor="View case">{"".join(frames)}
      <div class="reel__shade" aria-hidden="true"></div>
      <div class="reel__caption"><span class="label">Now showing</span><span class="reel__title">{E(C.CASES[0].get("name", C.CASES[0]["client"]))}</span><span class="reel__sub muted">{E(C.CASES[0]["industry"])}</span></div>
      <div class="live__bars" aria-hidden="true">{bars}</div>
    </a>'''


# ---------------------------------------------------------------------------
# Home
# ---------------------------------------------------------------------------
def build_home():
    r = ""
    stats = "".join(
        f'<div class="stat reveal" style="--d:{i*0.08:.2f}s"><span class="stat__num">{s.get("prefix","")}<span data-count="{s["num"]}">{s["num"]}</span><sup>{s["sup"]}</sup></span><p>{E(s["text"])}</p></div>'
        for i, s in enumerate(C.STATS))

    cards = "".join(
        f'''<article class="warp__card" data-industry="{E(c["industry"])}">
      <a href="work/{c["slug"]}.html" aria-label="{E(c.get("name", c["client"]))} case study">
        <div class="warp__media" data-cursor="View case">{live(c, "", "manual", i < 2)}</div>
        <div class="warp__meta"><h3>{E(c.get("name", c["client"]))} &mdash; <span class="muted">{E(c["title"])}</span></h3><span class="label">{E(c["year"])}</span></div>
      </a>
    </article>''' for i, c in enumerate(C.CASES))

    inds = "".join(
        f'''<a class="industry reveal" href="{i_["href"]}" data-img="{i_["img"]}"><span class="label">{k+1:02d}</span><span class="industry__name">{E(i_["name"])}</span><span class="industry__clients">{E(i_["clients"])}</span><span class="industry__arrow">{ARROW_UR}</span></a>'''
        for k, i_ in enumerate(C.INDUSTRIES))

    slots = "".join(
        f'''<div class="slot" style="--i:{i}"><span class="label">Slot {i+1:02d}</span><span class="slot__stamp">Booked</span><div><span class="slot__num">{i+1:02d}</span><div class="slot__state" style="margin-top:12px"><i></i><span class="slot__label">Booked</span></div></div></div>'''
        for i in range(4))

    services = "".join(
        f'''<details class="service reveal"{" open" if i == 0 else ""}><summary><span class="label">{i+1:02d}</span><h3 class="h3">{E(s["name"])}</h3><span class="service__plus" aria-hidden="true"></span></summary><div class="service__body"><p>{E(s["text"])}</p><ul>{"".join(f'<li class="chip">{E(ch)}</li>' for ch in s["chips"])}</ul></div></details>'''
        for i, s in enumerate(C.SERVICES))

    process = "".join(
        f'''<div class="step" style="--i:{i}"><span class="step__bar"></span><span class="step__n">{i+1:02d} / {len(C.PROCESS):02d}</span><h3 class="h3">{E(p["name"])}</h3><p>{E(p["text"])}</p></div>'''
        for i, p in enumerate(C.PROCESS))

    quotes = "".join(
        f'''<figure class="quote{" is-active" if i == 0 else ""}"><blockquote>{E(q["quote"])}</blockquote><figcaption><strong>{E(q["name"])}</strong><span class="muted">{E(q["role"])}</span></figcaption></figure>'''
        for i, q in enumerate(C.TESTIMONIALS))

    marquee = "".join(f"<span>{E(c)}</span>" for c in C.CLIENTS)

    ld = {
        "@context": "https://schema.org", "@type": "Organization", "name": "Overspace",
        "url": C.SITE["url"], "email": C.SITE["email"], "description": C.SITE["description"],
        "founder": [{"@type": "Person", "name": t["name"]} for t in C.TEAM[:3]],
        "address": [{"@type": "PostalAddress", "addressLocality": c["name"]} for c in C.CITIES],
    }

    page = head("Overspace — Product Design Studio", C.SITE["description"], r, "index.html")
    page += '<body>\n' + nav(r, "home")
    page += f"""<main id="main">

<section class="hero">
  <canvas class="stars" data-mode="drift" aria-hidden="true"></canvas>
  <div class="wrap hero__inner">
    <p class="hero__eyebrow label reveal">Product design studio &middot; New York / Berlin / Athens</p>
    <h1 class="display split">{lines("Product design for teams", "building what&rsquo;s <em>next.</em>")}</h1>
    <p class="hero__lede reveal" style="--d:.45s">We design and ship first versions of new products, sharpen the ones already live, and build the systems that let teams keep going &mdash; across eight industries.</p>
    <div class="hero__ctas reveal" style="--d:.55s">
      <a class="btn" href="#contact">Start a project {ARROW}</a>
      <a class="btn btn--ghost" href="#work">See the work</a>
    </div>
  </div>
  <div class="hero__reel reveal" style="--d:.7s">{reel(r)}</div>
</section>

<section class="warp" id="work" aria-label="Selected case studies">
  <div class="warp__stage">
    <canvas class="stars" data-mode="warp" data-density="0.00035" aria-hidden="true"></canvas>
    <div class="warp__hud">
      <div class="warp__hud-top">
        <h2 class="warp__title">Selected <em>work</em></h2>
        <div class="warp__counter"><b>01</b><span class="muted">/{len(C.CASES):02d}</span><small>Case studies</small></div>
      </div>
      <div class="warp__hud-bot">
        <div><p class="label" style="margin-bottom:6px">Industry</p><p class="warp__industry"><span>{E(C.CASES[0]["industry"])}</span></p></div>
        <div class="warp__progress" aria-hidden="true"><i></i></div>
        <a class="btn btn--ghost warp__cta" href="work/index.html">All work {ARROW}</a>
      </div>
    </div>
    <div class="warp__world">
    {cards}
    </div>
  </div>
</section>

<div class="marquee" aria-label="Clients"><div class="marquee__track">{marquee}{marquee}</div></div>

<section class="section">
  <div class="wrap">
    <div class="section-head">
      <p class="label reveal">By the numbers</p>
      <h2 class="h2 split">{lines("A decade of shipping.", "<em>Hundreds of millions</em> of users.")}</h2>
    </div>
    <div class="stats">{stats}</div>
  </div>
</section>

<section class="section" style="padding-top:0">
  <div class="wrap">
    <div class="section-head">
      <p class="label reveal">Industries</p>
      <h2 class="h2 split">{lines("Eight industries.", "One standard.")}</h2>
      <p class="lede reveal">Public health apps for two US states. Ticketing for the world&rsquo;s biggest artists. AI for sales teams. The problems change; the rigour doesn&rsquo;t.</p>
    </div>
    <div class="industries">{inds}</div>
  </div>
  <div class="industry__peek" aria-hidden="true"><img alt=""></div>
</section>

<section id="capacity" class="capacity" data-inview>
  <canvas class="stars" data-mode="drift" data-density="0.00012" aria-hidden="true"></canvas>
  <div class="capacity__inner">
    <div class="capacity__top">
      <div style="grid-column:1/span 8">
        <p class="label" style="margin-bottom:28px">Availability &middot; <span data-cap="booked">4</span>/<span data-cap="per-month">4</span> booked</p>
        <h2 class="h1">Four projects a month. <em data-cap="headline">Fully booked.</em></h2>
      </div>
      <p>We cap the studio at four engagements a month, so every project gets a senior team from first call to launch &mdash; never a rotation of juniors. It&rsquo;s why our clients stay for years.</p>
    </div>
    <div class="slots">{slots}</div>
    <div class="capacity__foot">
      <p class="capacity__next"><span data-cap-full>Next opening: <em data-cap="next">February 2027</em></span><span data-cap-open hidden><em data-cap="open">1</em> slot open this month</span></p>
      <a class="btn" href="{mailto('Waitlist — Overspace')}"><span data-cap-full>Join the waitlist</span><span data-cap-open hidden>Book a call</span> {ARROW}</a>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head">
      <p class="label reveal">What we do</p>
      <h2 class="h2 split">{lines("From the first sketch", "to the system <em>behind it.</em>")}</h2>
    </div>
    <div class="services">{services}</div>
  </div>
</section>

<section class="section" style="padding-top:0">
  <div class="wrap">
    <div class="section-head">
      <p class="label reveal">How we work</p>
      <h2 class="h2 split">{lines("Fast tools.", "<em>Human</em> judgment.")}</h2>
      <p class="lede reveal">Research first, always. AI does the heavy lifting in production &mdash; imagery in Recraft, prototypes in Claude Code, systems scaffolded in Storybook. What it doesn&rsquo;t do is decide what&rsquo;s right.</p>
    </div>
    <div class="process" data-inview>{process}</div>
  </div>
</section>

<section class="section" style="padding-top:0">
  <div class="wrap">
    <p class="label reveal" style="margin-bottom:40px">What clients say</p>
    <div class="quotes">{quotes}<div class="quotes__nav"></div></div>
  </div>
</section>

{cta(r)}
</main>
<script type="application/ld+json">{json.dumps(ld)}</script>
"""
    page += footer(r)
    write("index.html", page)


# ---------------------------------------------------------------------------
# Work index
# ---------------------------------------------------------------------------
def build_work_index():
    r = "../"
    tags = []
    for c in C.CASES:
        for t in c["tags"]:
            if t not in tags:
                tags.append(t)
    count = {t: sum(t in c["tags"] for c in C.CASES) for t in tags}
    filters = f'<button type="button" data-filter="all" aria-pressed="true">All<sup>{len(C.CASES)}</sup></button>' + "".join(
        f'<button type="button" data-filter="{E(t)}" aria-pressed="false">{E(t)}<sup>{count[t]}</sup></button>' for t in tags)
    items = "".join(
        f'''<article class="work-item reveal" data-tags="{E("|".join(c["tags"]))}">
      <a href="{c["slug"]}.html">
        <div class="work-item__media img-reveal" data-cursor="View case">{live(c, r, "view")}</div>
        <div class="work-item__meta"><div><h3>{E(c.get("name", c["client"]))}</h3><p>{E(c["title"])}</p></div><span class="label">{E(c["industry"])}</span></div>
      </a>
    </article>''' for c in C.CASES)

    page = head("Work — Overspace", "Selected case studies from Overspace: product design across commerce, music, health, sales, HR, data and productivity.", r, "work/index.html")
    page += "<body>\n" + nav(r, "work")
    page += f"""<main id="main">
<section class="page-head">
  <div class="wrap">
    <p class="label reveal">Selected work &middot; 2016 &mdash; 2026</p>
    <h1 class="display split" style="margin-top:24px">{lines("Work that", "<em>shipped.</em>")}</h1>
    <p class="lede reveal" style="--d:.3s">Zero-to-one MVPs, redesigns of products already in the market, and design systems that outlived the engagement &mdash; across eight industries.</p>
  </div>
</section>
<section style="padding-bottom:clamp(96px,12vw,180px)">
  <div class="wrap">
    <div class="filters reveal" role="group" aria-label="Filter case studies">{filters}</div>
    <div class="work-grid">{items}</div>
  </div>
</section>
{cta(r)}
</main>
"""
    page += footer(r)
    write("work/index.html", page)


# ---------------------------------------------------------------------------
# Case study
# ---------------------------------------------------------------------------
def build_case(i, c):
    r = "../"
    nxt = C.CASES[(i + 1) % len(C.CASES)]
    name = c.get("name", c["client"])
    stats = "".join(
        f'<div class="stat reveal" style="--d:{k*0.08:.2f}s"><span class="stat__num">{E(s["num"])}</span><p>{E(s["text"])}</p></div>'
        for k, s in enumerate(c["stats"]))
    blocks = []
    for b in c["blocks"]:
        paras = "".join(f"<p>{E(p)}</p>" for p in b["paras"])
        pts = ""
        if b.get("points"):
            pts = '<ul class="points">' + "".join(f"<li><b>{k+1:02d}</b><span>{E(p)}</span></li>" for k, p in enumerate(b["points"])) + "</ul>"
        figs = ""
        if b.get("figs"):
            figs = '<div class="case-figs">' + "".join(
                f'<figure class="case-fig{" case-fig--half" if f.get("half") else ""} reveal"><div class="frame img-reveal"><img src="{r}{f["src"]}" alt="{E(f["cap"])}" loading="lazy" decoding="async"></div><figcaption>{E(f["cap"])}</figcaption></figure>'
                for f in b["figs"]) + "</div>"
        blocks.append(f'''<div class="case-block"><p class="label reveal">{E(b["label"])}</p><div class="case-block__body"><h2 class="h3 reveal">{E(b["title"])}</h2><div class="reveal" style="--d:.1s">{paras}</div>{pts}</div></div>{figs}''')

    live_link = f'<a class="link-u" href="{c["url"]}" target="_blank" rel="noopener">{E(c["url"].replace("https://", "").replace("www.", ""))} &nearr;</a>' if c.get("url") else "&mdash;"
    page = head(f"{name} — {c['title']} · Overspace", c["summary"], r, f"work/{c['slug']}.html")
    page += "<body>\n" + nav(r, "work")
    page += f"""<main id="main">
<article>
<section class="case-hero">
  <div class="wrap">
    <div class="case-hero__crumbs label reveal"><a href="index.html">Work</a><span>/</span><span>{E(c["industry"])}</span></div>
    <h1 class="h1 split">{lines(E(name) + ":", f"<em>{E(c['title'])}</em>")}</h1>
    <p class="lede reveal" style="margin-top:32px;--d:.3s">{E(c["summary"])}</p>
    <dl class="case-meta reveal" style="--d:.4s">
      <div><dt class="label">Client</dt><dd>{E(c["client"])}</dd></div>
      <div><dt class="label">Industry</dt><dd>{E(c["industry"])}</dd></div>
      <div><dt class="label">Services</dt><dd>{E(c["services"])}</dd></div>
      <div><dt class="label">Platform</dt><dd>{E(c["platform"])}</dd></div>
      <div><dt class="label">Year &middot; Live</dt><dd>{E(c["year"])} &middot; {live_link}</dd></div>
    </dl>
  </div>
</section>
<div class="wrap case-cover">
  <div class="frame img-reveal">{live(c, r, "view", True)}</div>
  <div class="case-stats">{stats}</div>
  {"".join(blocks)}
  <a class="next-case" href="{nxt["slug"]}.html">
    <span class="label">Next case &middot; {E(nxt["industry"])}</span><br>
    <span class="next-case__title">{E(nxt.get("name", nxt["client"]))}<span class="arrow">{ARROW_UR}</span></span>
  </a>
</div>
</article>
{cta(r)}
</main>
"""
    page += footer(r)
    write(f"work/{c['slug']}.html", page)


# ---------------------------------------------------------------------------
# Studio (about + team)
# ---------------------------------------------------------------------------
def build_studio():
    r = ""
    def initials(n):
        p = n.split()
        return (p[0][0] + (p[-1][0] if len(p) > 1 else "")).upper()
    team = "".join(
        f'''<article class="member reveal" style="--d:{k*0.08:.2f}s">
      <div class="member__photo">{f'<img src="{t["photo"]}" alt="{E(t["name"])}" loading="lazy">' if t["photo"] else f'<div class="member__initials" aria-hidden="true"><span>{initials(t["name"])[0]}<em>{initials(t["name"])[1:]}</em></span></div>'}<span class="member__city">{E(t["city"])}</span></div>
      <h3>{E(t["name"])}</h3><p class="role">{E(t["role"])}</p><p class="bio">{E(t["bio"])}</p>
    </article>''' for k, t in enumerate(C.TEAM))
    principles = "".join(
        f'<div class="principle reveal" style="--d:{k*0.1:.1f}s"><span class="label">{k+1:02d}</span><h3 class="h3">{E(p["name"])}</h3><p>{E(p["text"])}</p></div>'
        for k, p in enumerate(C.PRINCIPLES))
    cities = "".join(
        f'<div class="city reveal"><span class="label">{E(c["name"])}</span><span class="city__time" data-tz="{c["tz"]}" data-big>--:--</span></div>'
        for c in C.CITIES)
    marquee = "".join(f"<span>{E(c)}</span>" for c in C.CLIENTS)

    page = head("Studio — Overspace", "Overspace is a senior product design team working between New York, Berlin and Athens. Meet the people behind the work.", r, "studio.html")
    page += "<body>\n" + nav(r, "studio")
    page += f"""<main id="main">
<section class="page-head" style="position:relative;overflow:hidden">
  <canvas class="stars" data-mode="drift" aria-hidden="true"></canvas>
  <div class="wrap" style="position:relative">
    <p class="label reveal">The studio</p>
    <h1 class="display split" style="margin-top:24px">{lines("Senior designers.", "<em>Zero</em> hand-offs.")}</h1>
    <p class="lede reveal" style="--d:.3s">Overspace is a product design studio of four senior designers across three time zones. We&rsquo;ve spent the last decade designing products used by hundreds of millions of people &mdash; and we keep the team small on purpose, so the people you meet are the people who do the work.</p>
  </div>
</section>

<section class="section--tight">
  <div class="wrap">
    <div class="section-head">
      <p class="label reveal">The team</p>
      <h2 class="h2 split">{lines("The people", "behind the <em>pixels.</em>")}</h2>
    </div>
    <div class="team">{team}</div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head">
      <p class="label reveal">How we&rsquo;re different</p>
      <h2 class="h2 split">{lines("Small by design.", "<em>Big</em> by output.")}</h2>
    </div>
    <div class="principles">{principles}</div>
  </div>
</section>

<div class="marquee" aria-label="Clients"><div class="marquee__track">{marquee}{marquee}</div></div>

<section class="section">
  <div class="wrap">
    <div class="section-head">
      <p class="label reveal">Where we are</p>
      <h2 class="h2 split">{lines("Three cities.", "One <em>long</em> workday.")}</h2>
      <p class="lede reveal">Between New York, Berlin and Athens, someone on the team is always awake &mdash; so your product moves while you sleep.</p>
    </div>
    <div class="cities">{cities}</div>
  </div>
</section>

{cta(r)}
</main>
"""
    page += footer(r)
    write("studio.html", page)


def write(rel, s):
    p = os.path.join(ROOT, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w", encoding="utf-8") as f:
        f.write(s)
    print("wrote", rel)


if __name__ == "__main__":
    build_home()
    build_work_index()
    for i, c in enumerate(C.CASES):
        build_case(i, c)
    build_studio()
