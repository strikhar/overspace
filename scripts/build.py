#!/usr/bin/env python3
"""
Builds the Overspace site from scripts/content.py.

    python3 scripts/build.py

Writes: index.html, studio.html, approach.html, work/index.html, work/<slug>.html,
        services/index.html, services/<slug>.html, 404.html, sitemap.xml, robots.txt
No dependencies beyond the Python standard library.
"""
import hashlib
import html
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import content as C  # noqa: E402
import services as S  # noqa: E402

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
def asset(path):
    """Add a content hash so browsers never show an old stylesheet or script."""
    with open(os.path.join(ROOT, path), "rb") as f:
        return f"{path}?{hashlib.md5(f.read()).hexdigest()[:8]}"


def webp_size(path):
    """Width and height of a .webp, read from its header."""
    with open(os.path.join(ROOT, path), "rb") as f:
        b = f.read(30)
    kind = b[12:16]
    if kind == b"VP8X":
        return 1 + int.from_bytes(b[24:27], "little"), 1 + int.from_bytes(b[27:30], "little")
    if kind == b"VP8L":
        n = int.from_bytes(b[21:25], "little")
        return 1 + (n & 0x3FFF), 1 + (n >> 14 & 0x3FFF)
    return int.from_bytes(b[26:28], "little") & 0x3FFF, int.from_bytes(b[28:30], "little") & 0x3FFF


def head(title, desc, r, path, og=None):
    og_img = f"{C.SITE['url']}/{og or C.SITE['og_image']}"
    url = f"{C.SITE['url']}/{path}".replace("/index.html", "/")
    return f"""<!doctype html>
<html lang="en" data-v="bold">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{E(title)}</title>
<meta name="description" content="{E(desc)}">
<link rel="canonical" href="{url}">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0a0a0b" media="(prefers-color-scheme: dark)">
<meta property="og:title" content="{E(title)}">
<meta property="og:description" content="{E(desc)}">
<meta property="og:type" content="website">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{og_img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Overspace, AI-first product design agency">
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
<link rel="stylesheet" href="{r}{asset("assets/css/site.css")}">
<link rel="stylesheet" href="{r}{asset("assets/css/orbit.css")}">
<link rel="stylesheet" href="{r}{asset("assets/css/versions.css")}">
<link rel="stylesheet" href="{r}{asset("assets/css/work-options.css")}">
<link rel="stylesheet" href="{r}{asset("assets/css/logo.css")}">
<link rel="stylesheet" href="{r}{asset("assets/css/edge.css")}">
<script>document.documentElement.classList.add('js');
(function(){{var d=document.documentElement,m=matchMedia("(prefers-color-scheme: dark)"),k="os-tweaks-2",K=["v","edge","motion","hero","stars","theme","head","world","frame","cursor","work","lead","plat"],s={{}};
function dark(){{var t=d.getAttribute("data-theme");d.classList.toggle("is-dark",t==="dark"||(t!=="light"&&m.matches))}}
try{{s=JSON.parse(localStorage.getItem(k))||{{}};var q=new URLSearchParams(location.search);
if(q.has("tweaks"))s.show=q.get("tweaks")!=="0";K.forEach(function(n){{if(q.has(n)){{s[n]=q.get(n);s.show=true}}}});localStorage.setItem(k,JSON.stringify(s));
if(s.show||(/^(localhost|127\\.0\\.0\\.1|\\[::1\\])$/.test(location.hostname)&&s.show!==false))K.forEach(function(n){{if(s[n])d.setAttribute("data-"+n,s[n])}});
if(d.getAttribute("data-v")==="base")d.removeAttribute("data-v")}}catch(e){{}}
dark();m.addEventListener("change",dark)}})();</script>
</head>
"""


# Icons for the console header. Worlds are drawn to read at 18px.
def _svg(body, size=16):
    return f'<svg width="{size}" height="{size}" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">{body}</svg>'


WORLDS = [  # key, name, surface gravity in m/s2 (same values as console.js), icon
    ("moon", "Moon", "1.62", '<circle cx="10" cy="10" r="7.5"/><circle cx="7.5" cy="8" r="1.8"/><circle cx="12.5" cy="12.5" r="1.3"/>'),
    ("mars", "Mars", "3.71", '<circle cx="10" cy="10" r="7.5" fill="currentColor"/>'),
    ("earth", "Earth", "9.81", '<circle cx="10" cy="10" r="7.5"/><path d="M4 6c3-1 5 0 5 2s-3 2-2 5l1 4M12 3c-1 2 1 3 3 3M17 11c-3-1-5 0-4 3l1 2"/>'),
    ("saturn", "Saturn", "10.44", '<circle cx="10" cy="10" r="4.6" fill="currentColor"/><ellipse cx="10" cy="10" rx="9" ry="2.8" transform="rotate(-18 10 10)"/>'),
    ("neptune", "Neptune", "11.15", '<circle cx="10" cy="10" r="7.5"/><path d="M6 11.5h6"/>'),
    ("jupiter", "Jupiter", "24.79", '<circle cx="10" cy="10" r="7.5"/><path d="M3.5 7h13M2.8 10.5h14.4M4 14h12"/>'),
]


def console(r, current):
    """Header for the Orbit version: logo + menu, a tray, and four controls (console.js)."""
    def link(href, label, key):
        cur = ' aria-current="page"' if key == current else ""
        return f'<a class="console__cell" href="{r}{href}"{cur}>{label}</a>'
    def tab(key, label, icon, cls=""):
        return f'<button class="console__cell console__cell--icon{cls}" type="button" data-tab-btn="{key}" aria-pressed="false" aria-label="{label}" title="{label}">{_svg(icon)}</button>'
    cities = "".join(f'<span>{E(c["name"])} <b data-tz="{c["tz"]}">--:--</b></span>' for c in C.CITIES)
    item = f'<span><i class="console__dot"></i><span data-cap="status-full">At capacity</span></span>{cities}'
    worlds = "".join(
        f'<button class="console__cell console__cell--icon" type="button" data-world-btn="{k}" aria-pressed="false" aria-label="{n}, {g} metres per second squared" title="{n}, {g} m/s²">{_svg(b, 18)}</button>'
        for k, n, g, b in WORLDS)
    play = _svg('<path class="i-play" d="M6 3.5v13l10-6.5z" fill="currentColor" stroke="none"/><path class="i-pause" d="M7 4v12M13 4v12" stroke-width="2.6"/>')
    bars = "<i></i>" * 12
    tabs = (tab("status", "Studio status", '<circle cx="10" cy="10" r="7.5"/><path d="M10 5.5V10l3 2"/>')
            + tab("world", "Pick a gravity", WORLDS[3][3])
            + tab("sound", "Sound", '<path d="M8 15V4l8-1.6V13"/><circle cx="5.8" cy="15" r="2.2" fill="currentColor"/><circle cx="13.8" cy="13" r="2.2" fill="currentColor"/>', " console__sound"))
    night = _svg('<circle cx="10" cy="10" r="7.5"/><path d="M10 2.5a7.5 7.5 0 010 15z" fill="currentColor"/>')
    return f"""<header class="console" data-tab="status">
  <nav class="console__box console__menu" aria-label="Primary">
    <a class="console__cell console__logo" href="{r}index.html" aria-label="Overspace home"><i class="brand__mark" aria-hidden="true"></i></a>
    {link("work/index.html", "Work", "work")}
    {link("services/index.html", "Services", "services")}
    {link("studio.html", "About", "studio")}
    {link("index.html#contact", "Contact", "_")}
  </nav>
  <div class="console__side">
    <div class="console__box console__tray">
      <a class="console__pane console__ticker" data-pane="status" href="{r}index.html#capacity" aria-label="Studio availability and local times"><span class="console__track">{item}</span><span class="console__track" aria-hidden="true">{item}</span></a>
      <div class="console__pane" data-pane="world" role="group" aria-label="Pick a gravity" hidden><p class="console__read"><b data-world-name>Mars</b> <span data-world-g>3.71 m/s²</span></p>{worlds}</div>
      <div class="console__pane" data-pane="sound" role="group" aria-label="Sound" hidden><p class="console__read"><b>Sounds of <span data-world-name>Mars</span></b></p><span class="console__meter" aria-hidden="true">{bars}</span><button class="console__cell console__cell--icon console__play" type="button" data-play aria-label="Play sound">{play}</button></div>
    </div>
    <div class="console__box console__tabs" role="group" aria-label="Site controls">
      {tabs}
      <button class="console__cell console__cell--icon" type="button" data-theme-btn aria-label="Switch day and night" title="Day / night">{night}</button>
    </div>
  </div>
</header>
"""


def orbit(r):
    """Orbit version hero: case studies circle a dotted planet (drawn by console.js)."""
    cards = "".join(
        f'<a class="orbit__card" href="{r}work/{c["slug"]}.html" data-name="{E(c.get("name", c["client"]))}" data-title="{E(c["title"])}" aria-label="{E(c.get("name", c["client"]))} case study" draggable="false"><img src="{r}{c["frames"][0][0]}" style="object-position:{c["frames"][0][1]}" alt="" loading="lazy" decoding="async" draggable="false"></a>'
        for c in C.CASES[:C.HOME_CASES])
    first = C.CASES[0]
    return f"""<div class="orbit" role="group" aria-label="Case studies in orbit">
    <canvas aria-hidden="true"></canvas>
    {cards}
    <p class="orbit__caption" aria-hidden="true"><b class="orbit__title">{E(first.get("name", first["client"]))}</b><span class="orbit__sub">{E(first["title"])}</span></p>
    <p class="orbit__world" aria-hidden="true"><b data-world-name>Mars</b><span data-world-g>3.71 m/s²</span></p>
  </div>"""


def nav(r, current):
    def link(href, label, key):
        cur = ' aria-current="page"' if key == current else ""
        return f'<a href="{r}{href}"{cur}>{label}</a>'
    return f"""<a class="skip" href="#main">Skip to content</a>
{console(r, current)}<header class="nav">
  <a class="brand" href="{r}index.html" aria-label="Overspace home"><span class="brand__mark" aria-hidden="true"></span></a>
  <nav class="nav__links" aria-label="Primary">
    {link("work/index.html", "Work", "work")}
    {link("services/index.html", "Services", "services")}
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
    <a class="menu__link" href="{r}services/index.html">Services</a>
    <a class="menu__link" href="{r}studio.html">Studio</a>
    <a class="menu__link" href="{r}index.html#contact">Contact</a>
  </nav>
  <a class="label" href="mailto:{C.SITE['email']}">{C.SITE['email']}</a>
</div>
"""


def cta(r, subject="New project"):
    return f"""<section class="cta" id="contact">
  <canvas class="stars" data-density="0.00008" aria-hidden="true"></canvas>
  <div class="wrap" style="position:relative">
    <p class="label reveal">Start a project</p>
    <h2 class="cta__big split" style="margin-top:28px">{lines("Let&rsquo;s build", "what&rsquo;s <em>next.</em>")}</h2>
    <div class="reveal" style="--d:.2s">
      <a class="cta__mail" href="{mailto(subject)}"><span class="circle">{ARROW_UR}</span><span class="link-u">{C.SITE['email']}</span></a>
      <p class="muted" style="margin-top:20px;max-width:34em">We take on <span data-cap="per-month">4</span> projects a month. <span data-cap-full>We&rsquo;re fully booked right now. Write anyway and we&rsquo;ll hold you a spot for <span data-cap="next">mid-January</span>.</span><span data-cap-open hidden>We have <span data-cap="open">1</span> open this month.</span></p>
    </div>
  </div>
</section>
"""


def footer(r):
    clocks = "".join(f'<li class="clock"><span>{E(c["name"])}</span><b data-tz="{c["tz"]}">--:--</b></li>' for c in C.CITIES)
    work = "".join(f'<li><a href="{r}work/{c["slug"]}.html">{E(c.get("name", c["client"]))}</a></li>' for c in C.CASES[:6])
    services = "".join(f'<li><a href="{r}services/{s["slug"]}.html">{E(s["name"])}</a></li>' for s in S.PAGES)
    social = "".join(f'<li><a href="{url}" target="_blank" rel="noopener">{E(n)}</a></li>' for n, url in C.SITE["social"])
    return f"""<footer class="footer">
  <div class="wrap">
    <div class="footer__grid">
      <div class="footer__col"><h4 class="label">Studio</h4><ul><li><a href="{r}work/index.html">Work</a></li><li><a href="{r}studio.html">About &amp; team</a></li><li><a href="{r}approach.html">Our approach</a></li><li><a href="{r}index.html#capacity">Availability</a></li><li><a href="{r}llms.txt">llms.txt</a></li></ul></div>
      <div class="footer__col"><h4 class="label">Services</h4><ul>{services}<li><a href="{r}services/index.html">All services</a></li></ul></div>
      <div class="footer__col"><h4 class="label">Selected work</h4><ul>{work}</ul></div>
      <div class="footer__col"><h4 class="label">Local time</h4><ul>{clocks}</ul></div>
      <div class="footer__col"><h4 class="label">Contact</h4><ul><li><a href="mailto:{C.SITE['email']}">{C.SITE['email']}</a></li>{social}<li><a href="https://chatgpt.com/?q=What+is+Overspace+%28overspace.co%29%3F" target="_blank" rel="noopener">Ask ChatGPT</a></li><li><a href="https://claude.ai/new?q=What+is+Overspace+%28overspace.co%29%3F" target="_blank" rel="noopener">Ask Claude</a></li></ul></div>
    </div>
    <div class="footer__base label"><span>&copy; 2026 Overspace. {E(C.SITE['tagline'])}.</span><span>{" &middot; ".join(E(c["name"]) for c in C.CITIES)}</span></div>
  </div>
</footer>
<div class="veil" aria-hidden="true"></div>
<canvas class="sky" aria-hidden="true"></canvas><canvas class="edge" aria-hidden="true"></canvas>
<script src="{r}{asset("assets/js/edge.js")}"></script>
<script src="{r}{asset("assets/js/site.js")}" defer></script>
<script src="{r}{asset("assets/js/console.js")}" defer></script>
<script src="{r}{asset("assets/js/tweaks.js")}" defer></script>
</body>
</html>
"""


def tint_style(c):
    return f'--pos:{c.get("pos", "center")}'


def live(c, r, eager=False, alt=""):
    """A living thumbnail: whole screenshots, one after another, on a plain panel."""
    out = []
    for k, (src, _) in enumerate(c["frames"]):
        cls = "live__frame" + (" is-active" if k == 0 else "")
        if src.endswith((".mp4", ".webm")):
            out.append(f'<video class="{cls}" src="{r}{src}" muted loop playsinline preload="metadata"></video>')
        else:
            w, h = webp_size(src)
            load = "eager" if (eager and k == 0) else "lazy"
            out.append(f'<img class="{cls}" src="{r}{src}" alt="{E(alt) if k == 0 else ""}" width="{w}" height="{h}" loading="{load}" decoding="async">')
    bars = "".join("<i><b></b></i>" for _ in c["frames"])
    return f'<div class="live">{"".join(out)}<div class="live__bars" aria-hidden="true">{bars}</div></div>'


def icon(d):
    return f'<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="{d}"/></svg>'


PLATFORM_ICON = {
    "Web": '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><rect x="1.65" y="3.15" width="14.7" height="11.7" rx="2"/><path d="M1.65 6.6h14.7"/></svg>',
    "Mobile": '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><rect x="4.65" y="1.65" width="8.7" height="14.7" rx="2.2"/><path d="M7.7 13.9h2.6"/></svg>',
}


def platform(c):
    """Platform label. The short form matches the filters on the Work page."""
    icons = "".join(PLATFORM_ICON[o] for o in c["on"])
    return f'<span class="on"><span class="on__icons">{icons}</span><span class="on__short">{" + ".join(c["on"])}</span><span class="on__full">{E(c["platform"])}</span></span>'


def tags(c, cls):
    return f'<span class="tags {cls}"><span class="tags__ind">{E(c["industry"])}</span>{platform(c)}</span>'


def shot(c, r, lazy=True):
    src = c["frames"][0][0]
    w, h = webp_size(src)
    return f'<img src="{r}{src}" alt="" width="{w}" height="{h}"{' loading="lazy"' if lazy else ""} decoding="async" draggable="false">'


def work_grid(r):
    """Option: cards with the industry and platform above the screenshot."""
    return '<div class="wgrid">' + "".join(
        f'''<a class="wcard" href="{r}work/{c["slug"]}.html" data-cursor="View case">
        <span class="wcard__top"><span class="ind">{E(c["industry"])}</span>{platform(c)}</span>
        <span class="wcard__img">{shot(c, r)}</span>
        <span class="wcard__name">{E(c.get("name", c["client"]))}</span><span class="wcard__title">{E(c["title"])}</span>
      </a>''' for c in C.CASES[:C.HOME_CASES]) + "</div>"


def work_list(r):
    """Option: one row per project. The screenshot beside the list follows the row in hand."""
    cs = C.CASES[:C.HOME_CASES]
    rows = "".join(
        f'''<li><a class="wrow{" is-on" if k == 0 else ""}" href="{r}work/{c["slug"]}.html"><span class="wrow__img">{shot(c, r)}</span><span class="wrow__name">{E(c.get("name", c["client"]))}</span><span class="ind">{E(c["industry"])}</span>{platform(c)}</a></li>'''
        for k, c in enumerate(cs))
    shots = "".join(f'<span class="wlist__shot{" is-on" if k == 0 else ""}">{shot(c, r)}</span>' for k, c in enumerate(cs))
    return f'''<div class="wlist"><div class="wlist__side" aria-hidden="true">{shots}</div>
      <div class="wlist__main"><div class="wlist__head label" aria-hidden="true"><span>Project</span><span>Industry</span><span>Platform</span></div><ul>{rows}</ul></div></div>'''


def work_map(r):
    """Option: every project on a map, industries down the side and platforms across the top."""
    cols = [("Web", ["Web"]), ("Web + Mobile", ["Web", "Mobile"]), ("Mobile", ["Mobile"])]
    head = "".join(f'<span class="on"><span class="on__icons">{"".join(PLATFORM_ICON[o] for o in on)}</span>{label}</span>' for label, on in cols)
    rows = ""
    for i in C.INDUSTRIES:
        cells = ""
        for label, on in cols:
            found = [c for c in C.CASES if c["sectors"][0] == i["name"] and c["on"] == on]
            cells += f'<div class="wmap__cell{"" if found else " is-empty"}">' + "".join(
                f'<a class="wmap__item" href="{r}work/{c["slug"]}.html" aria-label="{E(c.get("name", c["client"]))}, {E(i["name"])}, {label}">{shot(c, r)}<span class="wmap__name">{E(c.get("name", c["client"]))}</span><span class="wmap__on">{platform(c)}</span></a>' for c in found) + "</div>"
        rows += f'<div class="wmap__row"><h3 class="wmap__ind">{E(i["name"])}</h3>{cells}</div>'
    return f'<div class="wmap"><div class="wmap__row wmap__head" aria-hidden="true"><span></span>{head}</div>{rows}</div>'


def prints(r):
    """The first HOME_CASES projects, each a set of three whole screenshots that waits in a
    pile under the table. Picking a pile deals it out (prints() in site.js)."""
    items, piles = [], []
    for k, c in enumerate(C.CASES[:C.HOME_CASES]):
        name = E(c.get("name", c["client"]))
        on, yes = (" is-on", "true") if k == 0 else ("", "false")
        shots = []
        load = "eager" if k == 0 else "lazy"  # the first set sits just under the hero
        for src, _ in c["frames"][:3]:
            w, h = webp_size(src)
            shots.append((f'<img src="{r}{src}" alt="" width="{w}" height="{h}" loading="{load}" decoding="async" draggable="false">', w / h))
        a, b, d = (x[1] for x in shots)
        # Shape of the two small ones stacked: lets both columns end at the same height.
        col = 1 / (1 / b + 1 / d)
        piles.append(f'<button type="button" class="pile{on}" data-pick="{k}" aria-pressed="{yes}"><span class="pile__set">{"".join(x[0] for x in reversed(shots))}</span><span class="pile__name">{name}</span>{tags(c, "pile__tags")}</button>')
        items.append(f'''<article class="prints__item{on}" style="--a:{a:.4f};--r:{col:.4f};--b:{b:.4f};--d:{d:.4f}">
        <a class="prints__panel" href="{r}work/{c["slug"]}.html" aria-label="{name} case study">
          <span class="prints__set" data-cursor="View case"><span class="print prints__big">{shots[0][0]}</span><span class="prints__col"><span class="print" style="--i:1;--ar:var(--b)">{shots[1][0]}</span><span class="print" style="--i:2;--ar:var(--d)">{shots[2][0]}</span></span></span>
          <span class="prints__cap">{tags(c, "prints__tags")}<span class="h3">{name}</span><span>{E(c["title"])}</span><span class="label prints__meta">{E(c["industry"])}, {E(c["year"])}</span><span class="prints__more">See the case {ARROW}</span></span>
        </a>
      </article>''')
    return f'''<div class="prints">
      <div class="prints__items">{"".join(items)}</div>
      <div class="prints__piles" role="group" aria-label="Pick a project">{"".join(piles)}</div>
    </div>'''


# ---------------------------------------------------------------------------
# Structured data
# ---------------------------------------------------------------------------
ORG_ID = C.SITE["url"] + "/#organization"
CASE = {c["slug"]: c for c in C.CASES}
SERVICE = {s["slug"]: s for s in S.PAGES}


def ld_json(*nodes):
    data = json.dumps({"@context": "https://schema.org", "@graph": list(nodes)}, ensure_ascii=False)
    return f'<script type="application/ld+json">{data.replace("</", "<" + chr(92) + "/")}</script>\n'


def crumbs_ld(*trail):
    """trail = (name, path) pairs, after Home."""
    items = [("Home", "")] + list(trail)
    return {"@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": n, "item": f"{C.SITE['url']}/{p}"} for i, (n, p) in enumerate(items)]}


def case_ld(c, name):
    url = f"{C.SITE['url']}/work/{c['slug']}.html"
    imgs = [c["cover"]] + [f["src"] for b in c["blocks"] for f in b.get("figs", [])]
    return {"@type": "CreativeWork", "@id": url, "url": url, "name": f"{name}: {c['title']}", "description": c["summary"],
            "genre": "Case study", "about": c["industry"], "keywords": c["services"],
            "image": [f"{C.SITE['url']}/{i}" for i in dict.fromkeys(imgs)], "creator": {"@id": ORG_ID, "@type": "Organization", "name": "Overspace"}}


# ---------------------------------------------------------------------------
# Home
# ---------------------------------------------------------------------------
def quote_link(q):
    """Link from a testimonial to that client's case study, if there is one."""
    return f'<a class="quote__case link-u" href="work/{q["case"]}.html">See the case study</a>' if q.get("case") else ""


def build_home():
    r = ""
    stats = "".join(
        f'<div class="stat reveal" style="--d:{i*0.08:.2f}s"><span class="stat__num">{s.get("prefix","")}<span data-count="{s["num"]}">{s["num"]}</span><sup>{s["sup"]}</sup></span><p>{E(s["text"])}</p></div>'
        for i, s in enumerate(C.STATS))

    inds = "".join(
        f'''<a class="industry reveal" href="{i_["href"]}" data-img="{i_["img"]}"><span class="label">{k+1:02d}</span><span class="industry__name">{E(i_["name"])}</span><span class="industry__clients">{E(i_["clients"])}</span><span class="industry__arrow">{ARROW_UR}</span></a>'''
        for k, i_ in enumerate(C.INDUSTRIES))

    slots = "".join(
        f'''<div class="slot" style="--i:{i}"><span class="label">Slot {i+1:02d}</span><span class="slot__stamp">Booked</span><div><span class="slot__num">{i+1:02d}</span><div class="slot__state" style="margin-top:12px"><i></i><span class="slot__label">Booked</span></div></div></div>'''
        for i in range(4))

    services = "".join(
        f'''<details class="service reveal"{" open" if i == 0 else ""}><summary><span class="label">{i+1:02d}</span><h3 class="h3">{E(s["name"])}</h3><span class="service__plus" aria-hidden="true"></span></summary><div class="service__body"><p>{E(s["text"])}</p><ul>{"".join(f'<li class="chip">{E(ch)}</li>' for ch in s["chips"])}</ul><a class="link-u service__more" href="services/{s["page"]}.html">More about {E(SERVICE[s["page"]]["name"])}</a></div></details>'''
        for i, s in enumerate(C.SERVICES))

    process = "".join(
        f'''<div class="step" style="--i:{i}"><span class="step__bar"></span><span class="step__n">{i+1:02d} / {len(C.PROCESS):02d}</span><h3 class="h3">{E(p["name"])}</h3><p>{E(p["text"])}</p></div>'''
        for i, p in enumerate(C.PROCESS))

    quotes = "".join(
        f'''<figure class="quote{" is-active" if i == 0 else ""}"><blockquote>{E(q["quote"])}</blockquote><figcaption><img src="{q["photo"]}" alt="" width="64" height="64" loading="lazy" decoding="async"><span class="quote__who"><strong>{E(q["name"])}</strong><span class="muted">{E(q["role"])}</span></span>{quote_link(q)}</figcaption></figure>'''
        for i, q in enumerate(C.TESTIMONIALS))

    marquee = "".join(f"<span>{E(c)}</span>" for c in C.CLIENTS)

    org = {
        "@type": "Organization", "@id": ORG_ID, "name": "Overspace",
        "url": C.SITE["url"] + "/", "logo": C.SITE["url"] + "/og-image-icon.png", "slogan": C.SITE["tagline"], "email": C.SITE["email"], "sameAs": [u for _, u in C.SITE["social"]], "description": C.SITE["description"],
        "founder": [{"@type": "Person", "name": t["name"]} for t in C.TEAM[:3]],
        "address": [{"@type": "PostalAddress", "addressLocality": c["name"]} for c in C.CITIES],
        "knowsAbout": [s["name"] for s in S.PAGES],
    }
    site = {"@type": "WebSite", "@id": C.SITE["url"] + "/#website", "url": C.SITE["url"] + "/", "name": "Overspace", "publisher": {"@id": ORG_ID}}

    page = head("Overspace | AI-First Product Design Agency", C.SITE["description"], r, "index.html")
    page += '<body>\n' + nav(r, "home")
    page += f"""<main id="main">

<section class="hero">
  {orbit(r)}
  <canvas class="stars" aria-hidden="true"></canvas>
  <div class="wrap hero__inner">
    <p class="hero__eyebrow label reveal">{E(C.SITE["tagline"])} &middot; {" / ".join(E(c["name"]) for c in C.CITIES)}</p>
    <h1 class="display split">{lines("AI-first product design,", "with <em>human</em> judgment.")}</h1>
    <p class="hero__lede reveal" style="--d:.45s">We use AI to make prototypes, imagery and components faster. Senior designers decide what to build and when it&rsquo;s ready. We work on new products, redesigns and design systems.</p>
    <div class="hero__ctas reveal" style="--d:.55s">
      <a class="btn" href="#contact">Start a project {ARROW}</a>
      <a class="btn btn--ghost" href="#work">See the work</a>
    </div>
  </div>
</section>

<section class="section work" id="work">
  <div class="wrap">
    <div class="work__head"><h2 class="h1 split">{lines("Selected <em>work</em>")}</h2><a class="btn btn--ghost" href="work/index.html">All projects {ARROW}</a></div>
    {prints(r)}
    {work_list(r)}
    {work_grid(r)}
    {work_map(r)}
  </div>
</section>

<div class="marquee" aria-label="Clients"><div class="marquee__track">{marquee}{marquee}</div></div>

<section class="section" id="services">
  <div class="wrap">
    <div class="section-head">
      <p class="label reveal">What we do</p>
      <h2 class="h2 split">{lines("From the first sketch", "to the system <em>behind it.</em>")}</h2>
    </div>
    <div class="services">{services}</div>
    <p class="reveal" style="margin-top:40px"><a class="btn" href="services/index.html">All services {ARROW}</a></p>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head">
      <p class="label reveal">By the numbers</p>
      <h2 class="h2 split">{lines("A decade of shipping.", "From concerts to <em>public health.</em>")}</h2>
    </div>
    <div class="stats">{stats}</div>
  </div>
</section>

<section class="section" style="padding-top:0">
  <div class="wrap">
    <div class="section-head">
      <p class="label reveal">Industries</p>
      <h2 class="h2 split">{lines("Eight industries", "<em>so far.</em>")}</h2>
      <p class="lede reveal">We&rsquo;ve designed public health apps for two US states, ticketing used by artists like Harry Styles and Billie Eilish, and AI tools for sales teams.</p>
    </div>
    <div class="industries">{inds}</div>
  </div>
  <div class="industry__peek" aria-hidden="true"><img alt=""></div>
</section>

<section id="capacity" class="capacity" data-inview>
  <canvas class="stars" data-density="0.00012" aria-hidden="true"></canvas>
  <div class="capacity__inner">
    <div class="capacity__top">
      <div style="grid-column:1/span 8">
        <p class="label" style="margin-bottom:28px">Availability &middot; <span data-cap="booked">4</span>/<span data-cap="per-month">4</span> booked</p>
        <h2 class="h1">Four projects a month. <em data-cap="headline">Fully booked.</em></h2>
      </div>
      <p>We cap the studio at four engagements a month, so the same senior designers stay on your project from the first call to launch. We worked with Nifty for six years.</p>
    </div>
    <div class="slots">{slots}</div>
    <div class="capacity__foot">
      <p class="capacity__next"><span data-cap-full>Next opening: <em data-cap="next">mid-January</em></span><span data-cap-open hidden><em data-cap="open">1</em> slot open this month</span></p>
      <a class="btn" href="{mailto('Waitlist')}"><span data-cap-full>Join the waitlist</span><span data-cap-open hidden>Book a call</span> {ARROW}</a>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head">
      <p class="label reveal">How we work</p>
      <h2 class="h2 split">{lines("Fast tools.", "<em>Human</em> judgment.")}</h2>
      <p class="lede reveal">Every project starts with research. We make imagery in Recraft and prototypes in Claude Code, and set up design systems in Storybook with Claude&rsquo;s help. Our designers decide what&rsquo;s right for your users. <a class="link-u" href="approach.html">See how we work</a></p>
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
{ld_json(org, site)}"""
    page += footer(r)
    write("index.html", page)


# ---------------------------------------------------------------------------
# Work index
# ---------------------------------------------------------------------------
def build_work_index():
    r = "../"
    def row(kind, label, names):
        """One row of filters. Counts are kept up to date by filters() in site.js."""
        def btn(value, text, n, on):
            return f'<button type="button" data-kind="{kind}" data-value="{E(value)}" aria-pressed="{on}">{E(text)}<sup>{n}</sup></button>'
        n = {v: sum(v in c[kind] for c in C.CASES) for v in names}
        buttons = btn("", "All", len(C.CASES), "true") + "".join(btn(v, v, n[v], "false") for v in names if n[v])
        return f'<div class="filters__row" role="group" aria-label="{label}"><span class="label">{label}</span><div class="filters__set">{buttons}</div></div>'
    filters = row("on", "Platform", ["Web", "Mobile"]) + row("sectors", "Industry", [i["name"] for i in C.INDUSTRIES])
    items = "".join(
        f'''<article class="work-item reveal" data-on="{E("|".join(c["on"]))}" data-sectors="{E("|".join(c["sectors"]))}">
      <a href="{c["slug"]}.html">
        <div class="work-item__media img-reveal" data-cursor="View case">{live(c, r)}</div>
        <div class="work-item__meta"><div><h3>{E(c.get("name", c["client"]))}</h3><p>{E(c["title"])}</p></div><span class="label">{E(c["industry"])}</span></div>
      </a>
    </article>''' for c in C.CASES)

    page = head("Work | Overspace", "Selected case studies from Overspace: product design across commerce, music, health, sales, HR, data and productivity.", r, "work/index.html")
    page += "<body>\n" + nav(r, "work")
    page += f"""<main id="main">
<section class="page-head">
  <div class="wrap">
    <p class="label reveal">Selected work &middot; 2016 &mdash; 2026</p>
    <h1 class="display split" style="margin-top:24px">{lines("Work that", "<em>shipped.</em>")}</h1>
    <p class="lede reveal" style="--d:.3s">Zero-to-one MVPs, redesigns of products already in the market, and design systems, across eight industries.</p>
  </div>
</section>
<section style="padding-bottom:clamp(96px,12vw,180px)">
  <div class="wrap">
    <div class="filters reveal">{filters}<p class="sr-only" role="status" data-filter-status></p></div>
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
        for k, s in enumerate(c.get("stats", [])))
    stats = f'<div class="case-stats">{stats}</div>' if stats else ""
    blocks = []
    for b in c["blocks"]:
        paras = "".join(f"<p>{E(p)}</p>" for p in b["paras"])
        pts = ""
        if b.get("points"):
            pts = '<ul class="points">' + "".join(f"<li><b>{k+1:02d}</b><span>{E(p)}</span></li>" for k, p in enumerate(b["points"])) + "</ul>"
        figs = ""
        if b.get("figs"):
            figs = case_figs(b["figs"], r)
        blocks.append(f'''<div class="case-block"><p class="label reveal">{E(b["label"])}</p><div class="case-block__body"><h2 class="h3 reveal">{E(b["title"])}</h2><div class="reveal" style="--d:.1s">{paras}</div>{pts}</div></div>{figs}''')

    live_link = f'<a class="link-u" href="{c["url"]}" target="_blank" rel="noopener">{E(c["url"].replace("https://", "").replace("www.", ""))} &nearr;</a>' if c.get("url") else "&mdash;"
    when = f'<div><dt class="label">Year &middot; Live</dt><dd>{E(c["year"])} &middot; {live_link}</dd></div>' if c.get("year") else ""
    page = head(f"{name}: {c['title']} | Overspace", c["summary"], r, f"work/{c['slug']}.html")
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
      {when}
    </dl>
  </div>
</section>
<div class="wrap case-cover">
  <div class="frame img-reveal">{live(c, r, True, f"{name}: {c['title']}")}<button type="button" class="zoom" data-cursor="Zoom" data-cap="{E(name)}" aria-label="Zoom in on the {E(name)} screenshots"></button></div>
  {stats}
  {"".join(blocks)}
  {case_services(c, r)}
  <a class="next-case" href="{nxt["slug"]}.html">
    <span class="label">Next case &middot; {E(nxt["industry"])}</span><br>
    <span class="next-case__title">{E(nxt.get("name", nxt["client"]))}<span class="arrow">{ARROW_UR}</span></span>
  </a>
</div>
</article>
{cta(r)}
</main>
{ld_json(case_ld(c, name), crumbs_ld(("Work", "work/"), (name, f"work/{c['slug']}.html")))}"""
    page += footer(r)
    write(f"work/{c['slug']}.html", page)


# ---------------------------------------------------------------------------
# Studio (about + team)
# ---------------------------------------------------------------------------
def build_studio():
    r = ""
    team = "".join(
        f'''<article class="member reveal" style="--d:{k*0.08:.2f}s">
      <div class="member__photo"><img src="{t["photo"]}" alt="" loading="lazy" decoding="async"><span class="member__city">{E(t["city"])}</span><span class="member__plus" aria-hidden="true"></span></div>
      <h3><button class="member__open" type="button" data-member="{k}" aria-haspopup="dialog">{E(t["name"])}</button></h3><p class="role">{E(t["role"])}</p><p class="bio">{E(t["bio"])}</p>
    </article>''' for k, t in enumerate(C.TEAM))
    tz = {c["name"]: c["tz"] for c in C.CITIES}
    left = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M15 8H2M7 3L2 8l5 5"/></svg>'
    right = left.replace("M15 8H2M7 3L2 8l5 5", "M1 8h13M9 3l5 5-5 5")
    cross = left.replace("M15 8H2M7 3L2 8l5 5", "M3 3l10 10M13 3L3 13")
    def person(k, t):
        about = "".join(f"<p>{E(p)}</p>" for p in t["about"])
        skills = "".join(f'<li class="chip">{E(s)}</li>' for s in t["skills"])
        links = "".join(f'<a class="link-u" href="{u}" target="_blank" rel="noopener">{E(n)} &nearr;</a>' for n, u in t["links"])
        return f'''<dialog class="person" id="person-{k}" aria-labelledby="person-{k}-name">
  <div class="person__in">
    <div class="person__photo"><img src="{t["photo"]}" alt="Portrait of {E(t["name"])}" loading="lazy" decoding="async"></div>
    <div class="person__body">
      <p class="label">{E(t["city"])} &middot; <span data-tz="{tz[t["city"]]}">--:--</span></p>
      <h2 class="h2" id="person-{k}-name" tabindex="-1">{E(t["name"])}</h2>
      <p class="person__role">{E(t["role"])}</p>
      <div class="person__about">{about}</div>
      <h3 class="label">Good at</h3><ul class="person__chips">{skills}</ul>
      <p class="person__links">{links}</p>
    </div>
  </div>
  <div class="person__bar"><button type="button" data-step="-1" aria-label="Previous person">{left}</button><button type="button" data-step="1" aria-label="Next person">{right}</button><button type="button" data-close aria-label="Close">{cross}</button></div>
</dialog>'''
    people = "".join(person(k, t) for k, t in enumerate(C.TEAM))
    principles = "".join(
        f'<div class="principle reveal" style="--d:{k*0.1:.1f}s"><span class="label">{k+1:02d}</span><h3 class="h3">{E(p["name"])}</h3><p>{E(p["text"])}</p></div>'
        for k, p in enumerate(C.PRINCIPLES))
    cities = "".join(
        f'<div class="city reveal"><span class="label">{E(c["name"])}</span><span class="city__time" data-tz="{c["tz"]}" data-big>--:--</span></div>'
        for c in C.CITIES)
    marquee = "".join(f"<span>{E(c)}</span>" for c in C.CLIENTS)

    page = head("Studio | Overspace", "Meet Overspace: a small, senior, AI-first product design team working between New York and Barcelona. The people you meet are the people who design your product.", r, "studio.html")
    page += "<body>\n" + nav(r, "studio")
    page += f"""<main id="main">
<section class="page-head" style="position:relative;overflow:hidden">
  <canvas class="stars" aria-hidden="true"></canvas>
  <div class="wrap" style="position:relative">
    <p class="label reveal">The studio</p>
    <h1 class="display split" style="margin-top:24px">{lines("Three designers,", "<em>two</em> cities.")}</h1>
    <p class="lede reveal" style="--d:.3s">Overspace is a product design studio of senior designers in New York and Barcelona. We&rsquo;ve spent the last decade designing products for everything from concert tickets to public health. We keep the team small so the people you meet are the ones who do the work.</p>
  </div>
</section>

<section class="section--tight">
  <div class="wrap">
    <div class="section-head">
      <p class="label reveal">The team</p>
      <h2 class="h2 split">{lines("Meet the", "<em>designers.</em>")}</h2>
    </div>
    <div class="team">{team}</div>
  </div>
</section>
{people}

<section class="section">
  <div class="wrap">
    <div class="section-head">
      <p class="label reveal">Working together</p>
      <h2 class="h2 split">{lines("What it&rsquo;s like", "to <em>work with us.</em>")}</h2>
    </div>
    <div class="principles">{principles}</div>
  </div>
</section>

<div class="marquee" aria-label="Clients"><div class="marquee__track">{marquee}{marquee}</div></div>

<section class="section">
  <div class="wrap">
    <div class="section-head">
      <p class="label reveal">Where we are</p>
      <h2 class="h2 split">{lines("How the time", "<em>difference</em> helps.")}</h2>
      <p class="lede reveal">The day starts in Barcelona and ends in New York, so work on your product keeps moving after either side logs off.</p>
    </div>
    <div class="cities">{cities}</div>
  </div>
</section>

{cta(r)}
</main>
"""
    page += footer(r)
    write("studio.html", page)


# ---------------------------------------------------------------------------
# Services and approach (copy in services.py)
# ---------------------------------------------------------------------------
def case_figs(figs, r):
    # Every figure keeps its own shape. Two halves in a row share the width by shape, so both end up the same height.
    def fig(f):
        w, h = webp_size(f["src"])
        cap = E(f["cap"])
        return (f'<figure class="case-fig reveal" style="--ar:{w / h:.4f}"><div class="frame img-reveal"><img src="{r}{f["src"]}" alt="{cap}" width="{w}" height="{h}" loading="lazy" decoding="async">'
                f'<button type="button" class="zoom" data-cursor="Zoom" aria-label="Zoom in: {cap}"></button></div><figcaption>{cap}</figcaption></figure>')
    rows, todo = [], list(figs)
    while todo:
        n = 2 if len(todo) > 1 and todo[0].get("half") and todo[1].get("half") else 1
        rows.append('<div class="case-row">' + "".join(fig(f) for f in todo[:n]) + "</div>")
        todo = todo[n:]
    return '<div class="case-figs">' + "".join(rows) + "</div>"


def case_services(c, r):
    """On a case study: the services it is an example of."""
    links = "".join(f'<a class="chip" href="{r}services/{s["slug"]}.html">{E(s["name"])}</a>'
                    for s in S.PAGES if c["slug"] in [k for k, _ in s["cases"]])
    return f'<div class="case-block case-svc"><p class="label reveal">Services in this project</p><div class="case-block__body reveal"><div class="chips">{links}</div></div></div>' if links else ""


def block(label, title, body, figs=""):
    return f'<section class="case-block"><p class="label reveal">{E(label)}</p><div class="case-block__body"><h2 class="h3 reveal">{E(title)}</h2>{body}</div></section>{figs}'


def paras(ps):
    return '<div class="reveal" style="--d:.1s">' + "".join(f"<p>{E(p)}</p>" for p in ps) + "</div>"


def points(ps):
    return '<ul class="points">' + "".join(f"<li><b>{k+1:02d}</b><span>{E(p)}</span></li>" for k, p in enumerate(ps)) + "</ul>"


def faq(items):
    return '<div class="services faq">' + "".join(
        f'<details class="service"><summary><h3>{E(q)}</h3><span class="service__plus" aria-hidden="true"></span></summary><p>{E(a)}</p></details>'
        for q, a in items) + "</div>"


def service_rows(pages, r):
    return '<div class="industries">' + "".join(
        f'''<a class="industry reveal" href="{r}services/{s["slug"]}.html" data-img="{r}{s["img"]}"><span class="label">{k+1:02d}</span><span class="industry__name">{E(s["name"])}</span><span class="industry__clients">{E(s["short"])}</span><span class="industry__arrow">{ARROW_UR}</span></a>'''
        for k, s in enumerate(pages)) + '</div><div class="industry__peek" aria-hidden="true"><img alt=""></div>'


def build_services_index():
    r = "../"
    page = head("Product Design Services | Overspace", "Twelve product design services from one senior, AI-first team: AI products, UI/UX, mobile, MVPs, SaaS, redesigns, UX audits, embedded designers and more.", r, "services/index.html")
    page += "<body>\n" + nav(r, "services")
    page += f"""<main id="main">
<section class="page-head">
  <div class="wrap">
    <p class="label reveal">Services</p>
    <h1 class="display split" style="margin-top:24px">{lines("Product design,", "start to <em>shipped.</em>")}</h1>
    <p class="lede reveal" style="--d:.3s">Overspace is an AI-first product design agency for startups and growing teams. Start with the one that sounds closest to your problem. Most of them overlap, and we can combine them in one project.</p>
  </div>
</section>
<section>
  <div class="wrap">{service_rows(S.PAGES, r)}</div>
</section>
<section class="section">
  <div class="wrap">
    <div class="section-head">
      <p class="label reveal">Every project</p>
      <h2 class="h2 split">{lines("What you can", "<em>count on.</em>")}</h2>
    </div>
    <div class="principles">{"".join(f'<div class="principle reveal"><span class="label">{k+1:02d}</span><h3 class="h3">{E(p["name"])}</h3><p>{E(p["text"])}</p></div>' for k, p in enumerate(C.PRINCIPLES))}</div>
    <p class="reveal" style="margin-top:56px"><a class="btn btn--ghost" href="{r}approach.html">How we work {ARROW}</a></p>
  </div>
</section>
{cta(r)}
</main>
{ld_json({"@type": "ItemList", "name": "Overspace services", "itemListElement": [{"@type": "ListItem", "position": k + 1, "name": s["name"], "url": f"{C.SITE['url']}/services/{s['slug']}.html"} for k, s in enumerate(S.PAGES)]}, crumbs_ld(("Services", "services/")))}"""
    page += footer(r)
    write("services/index.html", page)


def build_service(s):
    r = "../"
    cover = CASE[s["cover"]]
    cname = cover.get("name", cover["client"])
    get = '<dl class="gets">' + "".join(f"<div><dt>{E(a)}</dt><dd>{E(b)}</dd></div>" for a, b in s["get"]) + "</dl>"
    blocks = "".join(block(b["label"], b["title"], paras(b["paras"]), case_figs(b["figs"], r) if b.get("figs") else "") for b in s["blocks"])
    src = s.get("source")
    if src:
        blocks += block("Worth knowing", src["title"], paras([src["text"]]) + f'<p class="source reveal"><a class="link-u" href="{src["link"][1]}" target="_blank" rel="noopener">{E(src["link"][0])} &nearr;</a></p>')
    url = f"{C.SITE['url']}/services/{s['slug']}.html"
    page = head(s["seo"], s["desc"], r, f"services/{s['slug']}.html")
    page += "<body>\n" + nav(r, "services")
    page += f"""<main id="main">
<section class="case-hero">
  <div class="wrap">
    <div class="case-hero__crumbs label reveal"><a href="index.html">Services</a><span>/</span><span>{E(s["name"])}</span></div>
    <h1 class="h1 split">{lines(E(s["title"][0]), f"<em>{E(s['title'][1])}</em>")}</h1>
    <p class="lede reveal" style="margin-top:32px;--d:.3s">{E(s["lede"])}</p>
    <div class="hero__ctas svc-ctas reveal" style="--d:.4s"><a class="btn" href="#contact">Start a project {ARROW}</a><a class="btn btn--ghost" href="{r}work/index.html">See the work</a></div>
  </div>
</section>
<div class="wrap case-cover">
  <div class="frame img-reveal">{live(cover, r, True, f"{cname}, designed by Overspace")}</div>
  <p class="svc-cover-cap muted">{E(cname)}. <a class="link-u" href="{r}work/{s["cover"]}.html">Read the case study</a></p>
  {block("In short", s["ask"], paras(s["what"]))}
  {block("When to call us", "Signs you need this", points(s["when"]))}
  {block("What you get", "Deliverables", get)}
  {blocks}
  {block("Questions", "Before you write to us", faq(s["faq"]))}
  <section class="svc-related">
    <h2 class="label">Often goes with</h2>
    {service_rows([SERVICE[k] for k in s["related"]], r)}
  </section>
</div>
{cta(r, f"New project: {s['name']}")}
</main>
{ld_json({"@type": "Service", "@id": url + "#service", "url": url, "name": s["name"], "serviceType": s["name"], "description": s["desc"], "provider": {"@type": "Organization", "@id": ORG_ID, "name": "Overspace", "url": C.SITE["url"] + "/"}}, crumbs_ld(("Services", "services/"), (s["name"], f"services/{s['slug']}.html")))}"""
    page += footer(r)
    write(f"services/{s['slug']}.html", page)


def build_approach():
    r = ""
    A = S.APPROACH
    steps = "".join(
        f'''<li class="phase reveal"><span class="label">{i+1:02d}</span><h3 class="h3">{E(p["name"])}</h3><p>{E(text)}</p><p class="phase__out"><span class="label">You get</span>{E(out)}</p></li>'''
        for i, (p, (text, out)) in enumerate(zip(C.PROCESS, A["steps"])))
    h = A["compare_head"]
    rows = "".join(f'<tr><th scope="row">{E(row[0])}</th>' + "".join(f'<td data-col="{E(h[k+1])}">{E(v)}</td>' for k, v in enumerate(row[1:])) + "</tr>" for row in A["compare"])
    page = head("How an AI-First Design Agency Works | Overspace", "What AI-first means at Overspace: where AI speeds up the work, where senior designers decide, our five-step process, and how we compare with traditional agencies and dev shops.", r, "approach.html")
    page += "<body>\n" + nav(r, "")
    page += f"""<main id="main">
<section class="page-head">
  <div class="wrap">
    <p class="label reveal">Our approach</p>
    <h1 class="display split" style="margin-top:24px">{lines("How we work", "with <em>AI.</em>")}</h1>
    <p class="lede reveal" style="--d:.3s">We use AI to build prototypes, images and components faster. Our designers put the time that saves into your users and the harder decisions.</p>
  </div>
</section>
<div class="wrap">
  {block("In short", "What is an AI-first design agency?", paras(A["definition"]))}
</div>
<section class="section--tight">
  <div class="wrap">
    <div class="section-head"><p class="label reveal">Process</p><h2 class="h2 split">{lines("How a project", "<em>runs.</em>")}</h2></div>
    <ol class="phases">{steps}</ol>
  </div>
</section>
<section class="section">
  <div class="wrap">
    <div class="section-head"><p class="label reveal">Is it a fit?</p><h2 class="h2 split">{lines("Us, or someone", "<em>else?</em>")}</h2>
    <p class="lede reveal">There are good reasons to hire a different kind of company.</p></div>
    <table class="compare reveal"><thead><tr>{"".join(f'<th scope="col">{E(x)}</th>' if x else "<td></td>" for x in h)}</tr></thead><tbody>{rows}</tbody></table>
    {block("Questions", "Before you write to us", faq(A["faq"]))}
  </div>
</section>
{cta(r)}
</main>
{ld_json(crumbs_ld(("Approach", "approach.html")))}"""
    page += footer(r)
    write("approach.html", page)


def write(rel, s):
    p = os.path.join(ROOT, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w", encoding="utf-8") as f:
        f.write(s)
    print("wrote", rel)


def build_404():
    """GitHub Pages shows this for any missing address, at any depth, so links start at the root."""
    r = "/"
    page = head("Page not found | Overspace", "This page doesn't exist.", r, "404.html")
    page = page.replace(f'<link rel="canonical" href="{C.SITE["url"]}/404.html">', '<meta name="robots" content="noindex">')
    page += "<body>\n" + nav(r, "")
    page += f"""<main id="main">
<section class="page-head lost">
  <canvas class="stars" aria-hidden="true"></canvas>
  <div class="wrap" style="position:relative">
    <p class="label reveal">404</p>
    <h1 class="display split" style="margin-top:24px">{lines("Nothing here", "but <em>space.</em>")}</h1>
    <p class="lede reveal" style="--d:.3s">This page moved or never existed. The work is still where you&rsquo;d expect it.</p>
    <p class="reveal lost__links" style="--d:.4s"><a class="btn" href="/work/index.html">See the work {ARROW}</a><a class="btn btn--ghost" href="/index.html">Home</a></p>
  </div>
</section>
</main>
"""
    page += footer(r)
    write("404.html", page)


def build_sitemap():
    paths = ["", "studio.html", "approach.html", "services/"] + [f'services/{s["slug"]}.html' for s in S.PAGES] + ["work/"] + [f'work/{c["slug"]}.html' for c in C.CASES]
    urls = "".join(f"  <url><loc>{C.SITE['url']}/{p}</loc></url>\n" for p in paths)
    write("sitemap.xml", f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{urls}</urlset>\n')
    write("robots.txt", f"User-agent: *\nAllow: /\nDisallow: /logo-handwrite.html\n\nSitemap: {C.SITE['url']}/sitemap.xml\n")


if __name__ == "__main__":
    build_home()
    build_work_index()
    for i, c in enumerate(C.CASES):
        build_case(i, c)
    build_services_index()
    for s in S.PAGES:
        build_service(s)
    build_approach()
    build_studio()
    build_404()
    build_sitemap()
