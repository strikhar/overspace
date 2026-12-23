"""LinkedIn company page covers. The logo is a ring with a bar over it: put two side by side and they
are eyes with eyebrows, and the bar can move like one. No text.
Run:  python3 social/linkedin-cover/build.py && node social/linkedin-cover/render.js
Writes SVGs into dist/, one dark and one orange per idea; render.js turns them into PNGs.
Covers are 1512 x 256. The logo covers x 45-286 from y 134 down on desktop, up to about x 350 on phones."""
import base64, io
from pathlib import Path
from PIL import Image

HERE = Path(__file__).resolve().parent
WORK = HERE.parents[1] / "assets" / "work"
W, H = 1512, 256
TONES = {"dark": ("#101214", "#eceeef"), "orange": ("#e8552b", "#ffffff")}
# file, and the box of the one screen to cut out of it (None: the whole picture)
SCREENS = {
    "giftly": ("giftly/home-marketplace", (56, 52, 1432, 1534)),
    "gitmart": ("gitmart/home", (42, 100, 1542, 1202)),
    "soax": ("soax/pricing", (312, 222, 1562, 1157)),
    "seated": ("seated/interstitial-dark", None),
    "seated2": ("seated/interstitial-light", None),
    "housing": ("housinganywhere/home", None),
    "nifty": ("nifty/tasks-kanban", None),
    "method": ("method/login", None),
    "atrium": ("atriumhq/landing-pages", (0, 0, 1620, 1520)),
    "agenteur": ("agenteur/signup", (40, 90, 1820, 1360)),
    "impulse": ("impulse/templates", (30, 30, 1570, 1370)),
    "solyd": ("solyd/widget", (50, 50, 1550, 860)),
}

def picture(key, w, h):
    """A screen as a data URI, filled into w x h from its top."""
    name, box = SCREENS[key]
    im = Image.open(WORK / f"{name}.webp").convert("RGB")
    if box: im = im.crop(box)
    if im.height / im.width > h / w: im = im.crop((0, 0, im.width, round(im.width * h / w)))
    else:
        cw = round(im.height * w / h); x = (im.width - cw) // 2; im = im.crop((x, 0, x + cw, im.height))
    if im.width > w * 2.5: im = im.resize((round(w * 2.5), round(h * 2.5)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, "JPEG", quality=92, subsampling=0)
    return "data:image/jpeg;base64," + base64.b64encode(b.getvalue()).decode()

def screen(key, x, y, w, h, ink, r=10, uid=""):
    rect = f'x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}"'
    return (f'<g id="{key}{uid}"><clipPath id="c-{key}{uid}"><rect {rect}/></clipPath><image x="{x}" y="{y}" width="{w}" height="{h}" preserveAspectRatio="none" '
            f'clip-path="url(#c-{key}{uid})" href="{picture(key, w, h)}"/><rect {rect} fill="none" stroke="{ink}" stroke-opacity=".16"/></g>')

def eye(cx, cy, r, bg, ink, look=(0, 0), lift=0, tilt=0):
    """One logo mark in its own proportions. look moves the hole, lift and tilt move the bar."""
    k = r / 39.25; bw, bh = 38.36 * k, 13.23 * k; by = cy - 56.75 * k - lift
    return (f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{ink}"/><circle cx="{cx + look[0]}" cy="{cy + look[1]}" r="{20.86 * k:.1f}" fill="#101214"/>'
            f'<rect x="{cx - bw/2:.1f}" y="{by:.1f}" width="{bw:.1f}" height="{bh:.1f}" fill="{ink}" transform="rotate({tilt} {cx} {by + bh/2:.1f})"/>')

def eyes(bg, ink):  # looking over the edge, at the logo
    return eye(900, 196, 92, bg, ink, (-30, 6)) + eye(1120, 196, 92, bg, ink, (-30, 6), 16, 9)

def team(bg, ink):  # four people behind four pieces of work, each with their own look
    w, g, o = 256, 28, ""
    moods = [((-15, 3), 0, 0, 9, 9), ((0, -14), 9, -7, 9, 7), ((-15, 3), 9, -9, 0, 0), ((-15, 4), -1, 9, -1, -9)]
    for i, (key, (look, l1, t1, l2, t2)) in enumerate(zip(["seated", "giftly", "gitmart", "housing"], moods)):
        x = 380 + i * (w + g); c = x + w / 2
        o += eye(c - 47, 118, 41, bg, ink, look, l1, t1) + eye(c + 47, 118, 41, bg, ink, look, l2, t2) + screen(key, x, 126, w, 170, ink)
    return o

def crowd(bg, ink):  # everyone looks at the logo, one looks at you
    o, r, n = "", 30, 0
    for row in range(2):
        for i in range(9):
            x, y = 60 + i * 172 + row * 86, 74 + row * 122
            if row and x < 330: continue
            d = ((165 - x) ** 2 + (195 - y) ** 2) ** .5; look = ((165 - x) / d * 11, (195 - y) / d * 11)
            you = (row, i) == (1, 5)
            if you: look = (0, 0)
            o += eye(x - 34, y, r, bg, ink, look) + eye(x + 34, y, r, bg, ink, look, 7 if you else 0, 10 if you else 0)
    return o

def wall(bg, ink):  # everything at once, tilted
    keys = list(SCREENS); w, h, g = 250, 180, 14; o = ""; n = 0
    for c in range(-1, 8):
        for r in range(-2, 4):
            k = keys[(c * 5 + r * 3) % len(keys)]
            o += screen(k, 300 + c * (w + g), -100 + r * (h + g) + (c % 2) * 90, w, h, ink, 10, f"-{n}"); n += 1
    return f'<g transform="rotate(-16 900 128)">{o}</g>'

IDEAS = {"1-eyes": eyes, "2-team": team, "3-crowd": crowd, "4-wall": wall}
dist = HERE / "dist"
dist.mkdir(exist_ok=True)
for name, draw in IDEAS.items():
    for tone, (bg, ink) in TONES.items():
        (dist / f"{name}-{tone}.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><rect width="{W}" height="{H}" fill="{bg}"/>{draw(bg, ink)}</svg>\n')
