"""LinkedIn company page cover, in the Altitude look: every project, from a dot to full size.
Run:  python3 social/linkedin-cover/build.py ["First line" "Second line"]
Writes an editable SVG (live text) per tone into dist/; render.js turns them into PNGs.
LinkedIn page covers are 1512 x 256. The logo covers x 45-286 from y 134 down (desktop),
and may reach further on phones, so the text starts at 400."""
import base64, io, math, sys
from html import escape
from pathlib import Path
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
import content as c

LINES = sys.argv[1:] or ["AI-first product design,", "with human judgment"]
W, H = 1512, 256
TONES = {"dark": ("#101214", "#eceeef", "#ffffff"), "light": ("#e8ecef", "#141618", "#141618")}
MID = 142  # vertical middle of the text
# One flight path: every project starts as a dot, passes over the text and lands large on the right.
# x, y, diameter along the path; pictures are spaced so the gaps between them stay even.
PATH = [(40, 74, 5), (340, 40, 11), (620, 30, 19), (850, 34, 34), (985, 58, 58), (1120, 100, 100), (1265, 140, 158), (1440, 128, 226)]
ORDER = ["solyd", "method", "housinganywhere", "nifty", "agenteur", "showcase", "corner-table", "covid-apps", "ring4", "hirement",
         "gitmart", "flex", "seated", "impulse", "atriumhq", "soax", "tbsj", "synchro", "giftly"]

def at(t):
    """Smooth point on PATH, t from 0 to 1 (Catmull-Rom)."""
    n = len(PATH) - 1; i = min(int(t * n), n - 1); u = t * n - i
    p = [PATH[max(0, min(n, i + k))] for k in (-1, 0, 1, 2)]
    return [.5 * (2 * b + (d - a) * u + (2 * a - 5 * b + 4 * d - e) * u * u + (3 * b - a - 3 * d + e) * u ** 3) for a, b, d, e in zip(*p)]

def along(n):
    """n points on the path, from the big end back, with equal gaps between picture edges."""
    fine = [at(i / 4000) for i in range(4000, -1, -1)]
    def walk(gap):
        out = [fine[0]]
        for q in fine:
            if math.dist(q[:2], out[-1][:2]) >= (q[2] + out[-1][2]) / 2 + gap: out.append(q)
        return out
    lo, hi = 1, 200
    for _ in range(40):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if len(walk(mid)) >= n else (lo, mid)
    return walk(lo)[:n][::-1]

def picture(case, size):
    im = Image.open(ROOT / case["cover"]).convert("RGB")
    s = min(im.size)
    x, y = (0, 0) if case["pos"] == "left top" else ((im.width - s) // 2, int((im.height - s) * (.4 if "40%" in case["pos"] else .5)))
    im = im.crop((x, y, x + s, y + s)).resize((size * 3, size * 3), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, "JPEG", quality=92)
    return base64.b64encode(b.getvalue()).decode()

cases = {x["slug"]: x for x in c.CASES}
pics = [(x, y, s, slug, picture(cases[slug], max(8, round(s)))) for (x, y, s), slug in zip(along(len(ORDER)), ORDER, strict=True)]
(HERE / "dist").mkdir(exist_ok=True)
for tone, (bg, ink, edge) in TONES.items():
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{W}" height="{H}" viewBox="0 0 {W} {H}">',
         f'<rect width="{W}" height="{H}" fill="{bg}"/>']
    for x, y, s, slug, b in pics:
        o.append(f'<g id="{slug}"><clipPath id="c-{slug}"><circle cx="{x:.1f}" cy="{y:.1f}" r="{s/2:.1f}"/></clipPath>'
                 f'<image x="{x-s/2:.1f}" y="{y-s/2:.1f}" width="{s:.1f}" height="{s:.1f}" clip-path="url(#c-{slug})" xlink:href="data:image/jpeg;base64,{b}"/>'
                 f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{max(.1, s/2-.5):.1f}" fill="none" stroke="{edge}" stroke-opacity=".14"/></g>')
    size, lead = 54, 60
    top = MID - lead * len(LINES) / 2 + 46
    o.append(f'<text font-family="Instrument Sans" font-weight="500" font-size="{size}" letter-spacing="-1.6" fill="{ink}">' +
             "".join(f'<tspan x="400" y="{top + i * lead:.0f}">{escape(l)}</tspan>' for i, l in enumerate(LINES)) + "</text></svg>")
    (HERE / "dist" / f"overspace-linkedin-cover-{tone}.svg").write_text("\n".join(o))
