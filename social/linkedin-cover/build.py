"""LinkedIn company page covers: real screens from the case studies peeking out from the bottom edge. No text.
Run:  python3 social/linkedin-cover/build.py && node social/linkedin-cover/render.js
Writes SVGs into dist/, one dark and one light per idea; render.js turns them into PNGs.
Covers are 1512 x 256. The logo covers x 45-286 from y 134 down on desktop, up to about x 350 on phones."""
import base64, io
from pathlib import Path
from PIL import Image

HERE = Path(__file__).resolve().parent
WORK = HERE.parents[1] / "assets" / "work"
W, H = 1512, 256
TONES = {"dark": ("#101214", "#ffffff"), "light": ("#e8ecef", "#141618")}
# file, and the box of the one screen to cut out of it (None: the whole picture)
SCREENS = {
    "giftly": ("giftly/home-marketplace", (56, 52, 1432, 1534)),
    "gitmart": ("gitmart/home", (42, 100, 1542, 1202)),
    "seated": ("seated/interstitial-dark", None),
    "housing": ("housinganywhere/home", None),
    "flex-m": ("flex/find-a-club", (112, 142, 492, 788)),
    "corner-m": ("corner-table/network", (582, 94, 1018, 1044)),
    "solyd-m": ("solyd/cashback-game", (594, 299, 1002, 1716)),
    "ring4-m": ("ring4/app-onboarding", (45, 126, 485, 884)),
    "synchro-m": ("synchro/events", (598, 109, 1004, 1000)),
    "seated-m": ("seated/interstitial-light-mobile", (0, 0, 750, 1624)),
}

def screen(key, x, w, show, tone, r=10):
    """One screen, w wide at x, with `show` px of it visible above the bottom edge."""
    name, box = SCREENS[key]
    im = Image.open(WORK / f"{name}.webp").convert("RGB")
    if box: im = im.crop(box)
    h = im.height * w / im.width
    assert h >= show, key
    # keep only the visible part
    part = round(show * im.width / w)
    im = im.crop((0, 0, im.width, part))
    if im.width > w * 3: im = im.resize((round(w * 3), round(show * 3)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, "JPEG", quality=93, subsampling=0)
    data = base64.b64encode(b.getvalue()).decode()
    y = H - show
    # the rounded box runs past the edge, so only the visible corners are round
    rect = f'x="{x}" y="{y}" width="{w}" height="{show + r * 2}" rx="{r}"'
    cid = f"c-{key}"
    return (f'<g id="{key}"><clipPath id="{cid}"><rect {rect}/></clipPath><image x="{x}" y="{y}" width="{w}" height="{show}" preserveAspectRatio="none" '
            f'clip-path="url(#{cid})" href="data:image/jpeg;base64,{data}"/><rect {rect} fill="none" stroke="{TONES[tone][1]}" stroke-opacity=".14"/></g>')

def even(keys, x0, x1, gap):
    w = (x1 - x0 - gap * (len(keys) - 1)) / len(keys)
    return [(k, round(x0 + i * (w + gap), 1), round(w, 1)) for i, k in enumerate(keys)]

def websites(t):
    return "".join(screen(k, x, w, 164, t) for k, x, w in even(["housing", "seated", "giftly", "gitmart"], 384, 1472, 24))

def phones(t):
    return "".join(screen(k, x, w, 176, t, r=14) for k, x, w in even(["flex-m", "synchro-m", "ring4-m", "solyd-m", "corner-m", "seated-m"], 420, 1452, 48))

def one(t):
    return screen("seated", 800, 600, 212, t, r=14)

IDEAS = {"1-websites": websites, "2-phones": phones, "3-one-screen": one}
dist = HERE / "dist"
dist.mkdir(exist_ok=True)
for name, draw in IDEAS.items():
    for tone, (bg, _) in TONES.items():
        (dist / f"{name}-{tone}.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><rect width="{W}" height="{H}" fill="{bg}"/>{draw(tone)}</svg>\n')
