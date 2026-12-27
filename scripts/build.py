#!/usr/bin/env python3
"""
Builds the Overspace site from scripts/content.py and scripts/services.py.

    python3 scripts/build.py

Writes: index.html, studio.html, approach.html, contact.html, work/index.html, work/<slug>.html,
        services/index.html, services/<slug>.html, 404.html, sitemap.xml, robots.txt
No dependencies beyond the Python standard library.

Every page is complete on its own: its text, all 20 projects and the footer are in the HTML.
assets/js/altitude.js then moves the projects into place and swaps pages without a reload.
"""
import hashlib
import html
import json
import os
import sys
from urllib.parse import quote

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import content as C  # noqa: E402
import services as S  # noqa: E402

ORG_ID = C.SITE["url"] + "/#organization"
SERVICE = {s["slug"]: s for s in S.PAGES}
TZ = {c["name"]: c["tz"] for c in C.CITIES}


def E(s):
    """Escape for HTML and turn straight apostrophes into typographic ones."""
    return html.escape(str(s), quote=True).replace("&#x27;", "\u2019")


def name(c):
    return c.get("name", c["client"])


def years(c):
    return c.get("year", "").replace(" \u2014 ", " to ")


# ---------------------------------------------------------------------------
# Capacity, in words
# ---------------------------------------------------------------------------
PER_MONTH, BOOKED, NEXT = (C.CAPACITY[k] for k in ("per_month", "booked", "next"))
OPEN = max(0, PER_MONTH - BOOKED)


def number(n):
    return ["no", "one", "two", "three", "four", "five", "six", "seven", "eight"][n] if n < 9 else str(n)


def slots(n):
    return f'{number(n)} slot{"" if n == 1 else "s"}'


HORIZON = f"{slots(OPEN).capitalize()} open this month" if OPEN else f"The next opening is {NEXT}"


def moons():
    """One full moon for each project this month, and an empty one for each open slot."""
    n = PER_MONTH if OPEN else PER_MONTH + 1  # when the month is full, the next one joins the row
    at = [i - (n - 1) / 2 for i in range(n)]
    taken = "".join(f'<i class="moon" style="--a:{a:g};--i:{i}"></i>' for i, a in enumerate(at[:BOOKED]))
    subject = "New project" if OPEN else NEXT[0].upper() + NEXT[1:]
    label = "Write to us about a slot this month" if OPEN else f"Write to us about the {NEXT} slot"
    empty = "".join(f'<a class="moon open" style="--a:{a:g};--i:{i + BOOKED}" href="{mailto(subject)}" aria-label="{E(label)}"></a>' for i, a in enumerate(at[BOOKED:]))

    def note(angles, title, text):
        return f'<p style="--a:{sum(angles) / len(angles):g}"><b>{E(title)}</b>{E(text)}</p>' if angles else ""
    if OPEN:
        notes = note(at[:BOOKED], "This month", f"{slots(BOOKED).capitalize()} taken") + note(at[BOOKED:], "Open now", slots(OPEN).capitalize())
    else:
        notes = note(at[:BOOKED], "This month", f"All {slots(PER_MONTH)} taken") + note(at[BOOKED:], NEXT[0].upper() + NEXT[1:], "Slot open")
    return f'<div class="moons">{taken}{empty}{notes}</div>'


# ---------------------------------------------------------------------------
# Files and images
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


def img(src, r, alt="", attrs=""):
    w, h = webp_size(src)
    return f'<img src="{r}{src}" width="{w}" height="{h}" alt="{E(alt)}" {attrs}decoding="async">'


def film(poster, r, label):
    """A short silent video: x.mp4, with its first frame in x.webp. altitude.js plays it once, when it comes on screen; without JavaScript it has the browser's controls."""
    w, h = webp_size(poster)
    mp4, small = poster.replace(".webp", ".mp4"), poster.replace(".webp", "-small.mp4")
    phone = f'<source src="{r}{asset(small)}" type="video/mp4" media="(max-width: 700px)">' if os.path.exists(os.path.join(ROOT, small)) else ""
    return f'<video poster="{r}{poster}" width="{w}" height="{h}" aria-label="{E(label)}" controls muted playsinline preload="none">{phone}<source src="{r}{asset(mp4)}" type="video/mp4"></video>'


def showreel(c):
    """The mp4 next to a project's cover, if there is one. It then plays on the cover, on the Work page and above the title of the case study."""
    mp4 = c["cover"].replace(".webp", ".mp4")
    if not os.path.exists(os.path.join(ROOT, mp4)):
        return None
    if any(f["src"] == c["cover"] for b in c["blocks"] for f in b.get("figs", [])):
        raise SystemExit(f"{c['slug']}: the showreel is already above the title, so take it out of the blocks")
    small = mp4.replace(".mp4", "-small.mp4")
    return mp4, small if os.path.exists(os.path.join(ROOT, small)) else mp4


def write(rel, s):
    p = os.path.join(ROOT, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w", encoding="utf-8") as f:
        f.write(s)
    print("wrote", rel)


# ---------------------------------------------------------------------------
# Parts shared by every page
# ---------------------------------------------------------------------------
SKY = {"home": ("#e8ecef", "#101214"), "contact": ("#e8ecef", "#101214"), "street": ("#f7f8f8", "#16191b")}


def mailto(subject):
    return f"mailto:{C.SITE['email']}?subject={quote(subject)}"


def head(title, desc, r, path, level):
    og_img = f"{C.SITE['url']}/{C.SITE['og_image']}"
    url = f"{C.SITE['url']}/{path}".replace("/index.html", "/")
    light, dark = SKY.get(level, ("#ffffff", "#1c1f21"))
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{E(title)}</title>
<meta name="description" content="{E(desc)}">
<link rel="canonical" href="{url}">
<meta name="theme-color" content="{light}" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="{dark}" media="(prefers-color-scheme: dark)">
<meta property="og:title" content="{E(title)}">
<meta property="og:description" content="{E(desc)}">
<meta property="og:type" content="website">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{og_img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="AI-first product design, with human judgment. Six app screens designed by Overspace.">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{E(title)}">
<meta name="twitter:description" content="{E(desc)}">
<meta name="twitter:image" content="{og_img}">
<link rel="icon" sizes="32x32" href="{r}{asset("favicon.ico")}">
<link rel="icon" type="image/svg+xml" href="{r}{asset("favicon.svg")}">
<link rel="apple-touch-icon" href="{r}{asset("apple-touch-icon.png")}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{r}{asset("assets/css/altitude.css")}">
<script>document.documentElement.classList.add("js")</script>
</head>
"""


def tile(c, r, level, slug):
    """A project. The same 20 are on every page, and altitude.js gives them their places."""
    w, h = webp_size(c["cover"])
    small = f"assets/work/{c['slug']}/cover-480.webp"
    sizes = "100vw" if slug == c["slug"] else "(max-width: 700px) 100vw, 50vw" if level == "street" else "96px"
    note = f'<small>{E(c["note"])}</small>' if c.get("note") else ""
    reel = showreel(c)
    film = f' data-film="{r}{asset(reel[0])}" data-small="{r}{asset(reel[1])}"' if reel else ""
    return (f'<a class="t" href="{r}work/{c["slug"]}.html" data-slug="{c["slug"]}" data-sector="{E(c["sectors"][0])}"{film}>'
            f'<img src="{r}{small}" srcset="{r}{small} 480w, {r}{c["cover"]} {w}w" sizes="{sizes}" width="{w}" height="{h}" alt="" style="object-position:{c["pos"]}" decoding="async">'
            f'<span class="cap"><b>{E(name(c))}</b> <span>{E(c.get("claim") or c["title"])}</span>{note}</span></a>')


def mail():
    return f'<p class="mail"><a href="mailto:{C.SITE["email"]}">{C.SITE["email"]}</a><button type="button" data-copy="{C.SITE["email"]}" aria-label="Copy the email address"><span aria-live="polite">Copy</span></button></p>'


def footer(r, with_mail=True):
    """Every page of the site, on every page."""
    def li(href, text):
        out = ' target="_blank" rel="noopener"' if href.startswith("https:") else ""
        return f'<li><a href="{href if out else r + href}"{out}>{E(text)}</a></li>'

    def col(title, items, cls=""):
        return f'<div{cls}><h2>{title}</h2><ul>{"".join(li(*i) for i in items)}</ul></div>'
    ask = "?q=What+is+Overspace+%28overspace.co%29%3F"
    two = ' class="two"'
    clocks = "".join(f'<span>{E(c["name"])} <time data-tz="{c["tz"]}"></time></span>' for c in C.CITIES)
    return f"""<footer class="foot">{mail() if with_mail else ""}<nav class="cols" aria-label="All pages">
{col("Overspace", [("work/", "Work"), ("studio.html", "Studio"), ("approach.html", "Our approach"), ("contact.html", "Availability"), ("llms.txt", "llms.txt")])}
{col("Services", [(f"services/{s['slug']}.html", s["name"]) for s in S.PAGES] + [("services/", "All services")], two)}
{col("Work", [(f"work/{c['slug']}.html", name(c)) for c in C.CASES] + [("work/", "All projects")], two)}
{col("Elsewhere", [(u, n) for n, u in C.SITE["social"]] + [("https://chatgpt.com/" + ask, "Ask ChatGPT"), ("https://claude.ai/new" + ask, "Ask Claude")])}
</nav><div class="base"><p>&copy; 2026 Overspace. {E(C.SITE["tagline"])}.</p><p class="clocks">{clocks}</p></div></footer>"""


def page(path, level, title, desc, body, ld="", current="", slug="", r=None):
    """level = how high up the page is, see plan in altitude.js.

    Links go to "work/", never "work/index.html": Google counts those as two addresses."""
    if r is None:
        r = "../" * path.count("/")

    def link(href, label, key):
        cur = ' aria-current="page"' if key == current else ""
        return f'<a href="{r}{href}"{cur}>{label}</a>'
    write(path, head(title, desc, r, path, level) + f"""<body data-l="{level}" data-slug="{slug}">
<a class="skip" href="#main">Skip to content</a>
<div id="app">
<header class="top"><a class="home" href="{r or "./"}" aria-label="Overspace home"><i class="mark"></i></a><nav aria-label="Main">{link("work/", "Work", "work")}{link("services/", "Services", "services")}{link("studio.html", "Studio", "studio")}{link("contact.html", "Contact", "contact")}</nav></header>
<div class="sky">
{chr(10).join(tile(c, r, level, slug) for c in C.CASES)}
</div>
<div class="page"><main id="main" tabindex="-1">
{body}
</main>
{footer(r, level != "contact")}</div>
<a class="planet" href="{r}contact.html"><span>{E(HORIZON)}</span></a>
</div>
{ld}<script src="{r}{asset("assets/js/altitude.js")}" onerror="document.documentElement.classList.remove('js')"></script>
</body>
</html>
""")


def lead(h, p):
    return f'<header class="lead"><h1>{E(h)}</h1><p>{E(p)}</p></header>'


def opening(h, p, cls="chead sub"):
    return f'<header class="{cls}"><h1>{E(h)}</h1><p>{E(p)}</p></header>'


def section(title, body, figs="", cls="blk"):
    return f'<section class="{cls}"><h2>{E(title)}</h2><div class="txt">{body}</div>{figs}</section>'


def ps(items):
    return "".join(f"<p>{E(p)}</p>" for p in items)


def ul(items):
    return f'<ul>{"".join(f"<li>{E(p)}</li>" for p in items)}</ul>' if items else ""


def pairs(items):
    """(term, text) or (term, text, what you get)"""
    return '<dl class="pairs">' + "".join(
        f'<div><dt>{E(x[0])}</dt><dd>{E(x[1])}{f" <em>You get: {E(x[2][0].lower() + x[2][1:])}.</em>" if len(x) > 2 else ""}</dd></div>' for x in items) + "</dl>"


def blocks(items, r):
    def fig(f):  # a picture on its own row shows at half its pixels at most, so it stays sharp on retina screens
        w = webp_size(f["src"])[0]
        size = " class=half" if f.get("half") else " class=wide" if f.get("video") and w >= 2560 else f'{" class=wide" if w >= 2800 else ""} style="max-width:{w // 2}px"'
        return f'<figure{size}>{film(f["src"], r, f["cap"]) if f.get("video") else img(f["src"], r, f["cap"], "loading=lazy ")}<figcaption>{E(f["cap"])}</figcaption></figure>'
    return "".join(section(b["title"], ps(b.get("paras", [])) + ul(b.get("points")),
                           f'<div class="figs">{"".join(fig(f) for f in b["figs"])}</div>' if b.get("figs") else "") for b in items)


def services_list(pages, r):
    return '<ul class="rel">' + "".join(f'<li><a href="{r}services/{s["slug"]}.html">{E(s["name"])}</a> {E(s["short"])}</li>' for s in pages) + "</ul>"


# ---------------------------------------------------------------------------
# Structured data
# ---------------------------------------------------------------------------
def ld_json(*nodes):
    data = json.dumps({"@context": "https://schema.org", "@graph": list(nodes)}, ensure_ascii=False)
    return f'<script type="application/ld+json">{data.replace("</", "<" + chr(92) + "/")}</script>\n'


def crumbs_ld(*trail):
    """trail = (name, path) pairs, after Home."""
    items = [("Home", "")] + list(trail)
    return {"@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": n, "item": f"{C.SITE['url']}/{p}"} for i, (n, p) in enumerate(items)]}


def list_ld(title, items):
    return {"@type": "ItemList", "name": title, "itemListElement": [
        {"@type": "ListItem", "position": k + 1, "name": n, "url": f"{C.SITE['url']}/{p}"} for k, (n, p) in enumerate(items)]}


def case_ld(c):
    url = f"{C.SITE['url']}/work/{c['slug']}.html"
    imgs = [c["cover"]] + [f["src"] for b in c["blocks"] for f in b.get("figs", [])]
    return {"@type": "CreativeWork", "@id": url, "url": url, "name": f"{name(c)}: {c['title']}", "description": c["summary"],
            "genre": "Case study", "about": c["industry"], "keywords": c["services"],
            "image": [f"{C.SITE['url']}/{i}" for i in dict.fromkeys(imgs)], "creator": {"@id": ORG_ID, "@type": "Organization", "name": "Overspace"}}


# ---------------------------------------------------------------------------
# Pages
# ---------------------------------------------------------------------------
def build_home():
    org = {
        "@type": "Organization", "@id": ORG_ID, "name": "Overspace",
        "url": C.SITE["url"] + "/", "logo": C.SITE["url"] + "/" + asset("og-image-icon.png"), "slogan": C.SITE["tagline"], "email": C.SITE["email"], "sameAs": C.SITE["profiles"], "description": C.SITE["description"],
        "founder": [{"@type": "Person", "name": t["name"]} for t in C.TEAM],
        "address": [{"@type": "PostalAddress", "addressLocality": c["name"]} for c in C.CITIES],
        "knowsAbout": [s["name"] for s in S.PAGES],
    }
    site = {"@type": "WebSite", "@id": C.SITE["url"] + "/#website", "url": C.SITE["url"] + "/", "name": "Overspace", "publisher": {"@id": ORG_ID}}
    page("index.html", "home", "Overspace | AI-First Product Design Agency", C.SITE["description"],
         f'<div class="center"><h1>{E(C.HOME["title"])}</h1><p>{E(C.HOME["text"])}</p><a class="go" href="work/">Explore our work</a></div>',
         ld_json(org, site))


def build_work_index():
    page("work/index.html", "street", "Work | Overspace", "Selected case studies from Overspace: product design across commerce, music, health, sales, HR, data and productivity.",
         f"""<header class="work"><h1>{E(C.WORK["title"])}</h1><p>{C.WORK["text"]}</p><p class="tabs"><a href="./" aria-current="true">All projects</a><a href="./#by-industry">By industry</a></p></header>""",
         ld_json(list_ld("Overspace projects", [(name(c), f"work/{c['slug']}.html") for c in C.CASES]), crumbs_ld(("Work", "work/"))), "work")


def build_case(i, c):
    r, nxt = "../", C.CASES[(i + 1) % len(C.CASES)]
    client = E(name(c))
    if c.get("url"):
        client = f'<a href="{c["url"]}" target="_blank" rel="noopener">{client}</a>'
    facts = [("Client", client), ("Year", E(years(c))), ("Industry", E(c["industry"])), ("Platform", E(c["platform"])), ("Services", E(c["services"]))]
    facts = "".join(f"<div><dt>{k}</dt><dd>{v}</dd></div>" for k, v in facts if v)
    stats = "".join(f'<div><dt>{E(s["num"])}</dt><dd>{E(s["text"])}</dd></div>' for s in c.get("stats", []))
    quotes = "".join(
        f'<section class="blk said"><h2>What {E(name(c))} said</h2><figure><blockquote>{E(q["quote"])}</blockquote><figcaption>{img(q["photo"], r, "", "loading=lazy ")}<span>{E(q["name"])}<br>{E(q["role"])}</span></figcaption></figure></section>'
        for q in C.TESTIMONIALS if q["case"] == c["slug"])
    label = f"{name(c)}: {c['title']}"
    cover = f'<div class="cover">{film(c["cover"], r, label)}</div>' if showreel(c) else img(c["cover"], r, label, 'class="cover" ')
    used = [s for s in S.PAGES if c["slug"] in [k for k, _ in s["cases"]]]
    page(f"work/{c['slug']}.html", "work", f"{name(c)}: {c['title']} | Overspace", c["summary"],
         f"""<noscript>{cover}</noscript>
{opening(c.get("claim") or c["title"], c["summary"], "chead under" if showreel(c) else "chead")}
{f'<dl class="stats">{stats}</dl>' if stats else ""}<dl class="facts">{facts}</dl>
{blocks(c["blocks"], r)}{quotes}{section("Services in this project", services_list(used, r)) if used else ""}
<p class="next"><span>Next project</span><a href="{nxt["slug"]}.html">{E(nxt.get("claim") or nxt["title"])}</a></p><p class="up"><a href="./">All projects</a></p>""",
         ld_json(case_ld(c), crumbs_ld(("Work", "work/"), (name(c), f"work/{c['slug']}.html"))), "work", c["slug"])


def build_services_index():
    items = "".join(f'<li><a href="{s["slug"]}.html"><h2>{E(s["name"])}</h2><p>{E(s["short"])}</p></a></li>' for s in S.PAGES)
    page("services/index.html", "services", "Product Design Services | Overspace", "Twelve product design services from one senior, AI-first team: AI products, UI/UX, mobile, MVPs, SaaS, redesigns, UX audits, embedded designers and more.",
         lead("Services", "We design the product, and your engineers build it.") + f'<ul class="svc">{items}</ul>',
         ld_json(list_ld("Overspace services", [(s["name"], f"services/{s['slug']}.html") for s in S.PAGES]), crumbs_ld(("Services", "services/"))), "services")


def build_service(s):
    r, src = "../", s.get("source")
    url = f"{C.SITE['url']}/services/{s['slug']}.html"
    source = section(src["title"], f'{ps([src["text"]])}<p class="links"><a href="{src["link"][1]}" target="_blank" rel="noopener">{E(src["link"][0])}</a></p>') if src else ""
    page(f"services/{s['slug']}.html", "services", s["seo"], s["desc"],
         f"""{opening(" ".join(s["title"]).rstrip("."), s["lede"])}
{section(s["ask"], ps(s["what"]))}
{section("Signs you need this", ul(s["when"]))}
{section("What you get", pairs(s["get"]))}
{blocks(s["blocks"], r)}{source}
{section("Before you write to us", pairs(s["faq"]))}
{section("Often goes with", services_list([SERVICE[k] for k in s["related"]], r))}""",
         ld_json({"@type": "Service", "@id": url + "#service", "url": url, "name": s["name"], "serviceType": s["name"], "description": s["desc"], "provider": {"@type": "Organization", "@id": ORG_ID, "name": "Overspace", "url": C.SITE["url"] + "/"}}, crumbs_ld(("Services", "services/"), (s["name"], f"services/{s['slug']}.html"))),
         "services", s["slug"])


def build_approach():
    A = S.APPROACH
    h = A["compare_head"]
    rows = "".join(f'<tr><th scope="row">{E(w[0])}</th>' + "".join(f'<td data-h="{E(h[k + 1])}">{E(v)}</td>' for k, v in enumerate(w[1:])) + "</tr>" for w in A["compare"])
    page("approach.html", "approach", "How an AI-First Design Agency Works | Overspace", "What AI-first means at Overspace: where AI speeds up the work, where senior designers decide, our five-step process, and how we compare with traditional agencies and dev shops.",
         f"""{opening("How we work with AI", "We use AI to build prototypes, images and components faster. Our designers put the time that saves into your users and the harder decisions.")}
{section("What is an AI-first design agency?", ps(A["definition"]))}
{section("How a project runs", pairs([(p["name"], *step) for p, step in zip(C.PROCESS, A["steps"])]))}
{section("What it’s like to work with us", pairs([(p["name"], p["text"]) for p in C.PRINCIPLES]))}
<section class="blk wide"><h2>Us, or someone else?</h2><table><thead><tr>{"".join(f'<th scope="col">{E(x)}</th>' if x else "<td></td>" for x in h)}</tr></thead><tbody>{rows}</tbody></table></section>
{section("Before you write to us", pairs(A["faq"]))}""",
         ld_json(crumbs_ld(("Approach", "approach.html"))))


def build_studio():
    def where(t):
        return f'<span class="tag">{E(t["city"])} <time data-tz="{TZ[t["city"]]}"></time></span>'

    def key(t):
        return t["name"].split()[0].lower()

    def card(t):
        return f'<a href="#{key(t)}" data-card="{key(t)}"><span class="shot">{img(t["photo"], "")}{where(t)}</span><h2>{E(t["name"])}</h2><p>{E(t["role"].split(" · ")[1])}</p><p>{E(t["bio"])}</p></a>'

    def profile(t):  # opens in a sheet over the page, see openSheet in altitude.js
        links = "".join(f'<a href="{u}" target="_blank" rel="noopener">{E(n)}</a>' for n, u in t["links"])
        others = "".join(f'<a href="#{key(o)}">{img(o["photo"], "", "", "loading=lazy ")}{E(o["name"].split()[0])}</a>' for o in C.TEAM if o is not t)
        return f"""<section class="profile" id="{key(t)}"><button class="shut" type="button">Close</button><div class="pic">{img(t["photo"], "", t["name"], "loading=lazy ")}</div><div class="bio"><h2>{E(t["name"])}</h2><p class="dim">{E(t["role"])}</p>{where(t)}{ps(t["about"])}<p class="links">{links}</p><p class="others">{others}</p></div></section>"""
    page("studio.html", "studio", "Studio | Overspace", "Meet Overspace: a small, senior, AI-first product design team working between New York and Barcelona. The people you meet are the people who design your product.",
         f"""{lead("Studio", "The people you meet on the first call are the ones who design your product.")}
<div class="team">{"".join(card(t) for t in C.TEAM)}</div>
{chr(10).join(profile(t) for t in C.TEAM)}""", ld_json(crumbs_ld(("Studio", "studio.html"))), "studio")


def build_contact():
    left = f"{slots(OPEN)} {'is' if OPEN == 1 else 'are'} open this month" if OPEN else f"the next slot opens in {NEXT}"
    page("contact.html", "contact", "Contact | Overspace", f"Write to {C.SITE['email']} to start a project with Overspace. We take on {number(PER_MONTH)} projects a month, and {left}.",
         f"""<header class="hello"><h1>Say hello</h1>{mail()}<p><a href="studio.html#illia">Illia</a> usually answers. We take on {number(PER_MONTH)} projects a month, and {E(left)}.</p></header>
{moons()}
<section class="play"><h2>What we’re listening to</h2><iframe title="Our Spotify playlist" src="https://open.spotify.com/embed/playlist/{C.SITE["playlist"]}?utm_source=generator&amp;theme=0" width="100%" height="352" allowfullscreen allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe></section>""",
         ld_json(crumbs_ld(("Contact", "contact.html"))), "contact")


def build_404():
    """GitHub Pages shows this for any missing address, at any depth, so links start at the root."""
    page("404.html", "lost", "Page not found | Overspace", "This page doesn't exist.",
         lead("Nothing here but space", "This page moved or never existed. The work is still where you’d expect it.")
         + '<p class="links"><a href="/work/">See the work</a><a href="/">Home</a></p>', r="/")
    p = os.path.join(ROOT, "404.html")
    with open(p, encoding="utf-8") as f:
        s = f.read()
    with open(p, "w", encoding="utf-8") as f:
        f.write(s.replace(f'<link rel="canonical" href="{C.SITE["url"]}/404.html">', '<meta name="robots" content="noindex">'))


def build_sitemap():
    paths = ["", "studio.html", "approach.html", "contact.html", "services/"] + [f'services/{s["slug"]}.html' for s in S.PAGES] + ["work/"] + [f'work/{c["slug"]}.html' for c in C.CASES]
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
    build_contact()
    build_404()
    build_sitemap()
