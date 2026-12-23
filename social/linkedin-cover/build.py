"""LinkedIn company page covers: minimal, no text, drawn from the Overspace mark (a ring with a bar over it).
Run:  python3 social/linkedin-cover/build.py && node social/linkedin-cover/render.js
Writes SVGs into dist/, one dark and one light per idea; render.js turns them into PNGs.
Covers are 1512 x 256. The logo covers x 45-286 from y 134 down on desktop, up to about x 350 on phones."""
import math
from pathlib import Path

W, H = 1512, 256
TONES = {"dark": ("#101214", "#eceeef", "#23282c"), "light": ("#e8ecef", "#141618", "#d3dade")}

def mark(cx, cy, r, fill, bar=True):
    """The logo's own proportions: ring 39.25 / 20.86, bar 38.36 x 13.23 sitting 43.52 above the centre."""
    k = r / 39.25; t = 18.39 * k
    ring = f'<circle cx="{cx:.2f}" cy="{cy:.2f}" r="{r - t/2:.2f}" fill="none" stroke="{fill}" stroke-width="{t:.2f}"/>'
    return ring + (f'<rect x="{cx - 19.18*k:.2f}" y="{cy - 56.75*k:.2f}" width="{38.36*k:.2f}" height="{13.23*k:.2f}" fill="{fill}"/>' if bar else "")

def horizon(bg, ink, soft):  # the logo from very close: the ring is a horizon, the bar floats over it
    r, top = 3400, 158
    return f'<circle cx="960" cy="{top + r}" r="{r}" fill="{soft}"/><rect x="900" y="92" width="120" height="24" fill="{ink}"/>'

def row(bg, ink, soft):  # a line of rings, one of them is us
    n, r, gap = 14, 17, 78
    return "".join(mark(420 + i * gap, 136, r, ink if i == 10 else soft_ring(bg), i == 10) for i in range(n))

def soft_ring(bg):
    return "#343a3e" if bg == "#101214" else "#bfc7cc"

def scale(bg, ink, soft):  # one shape seen from further and further away
    x, d, o = 1330, 168, ""
    while d > 1.6:
        o += f'<circle cx="{x:.1f}" cy="128" r="{d/2:.2f}" fill="{ink}"/>'
        n = d * .62; x -= d / 2 + n / 2 + 26 + d * .12; d = n
    return o

def crop(bg, ink, soft):  # the logo, large and cut off by the edge
    return mark(1120, 318, 200, soft)

IDEAS = {"1-horizon": horizon, "2-one-of-many": row, "3-distance": scale, "4-big-mark": crop}
dist = Path(__file__).resolve().parent / "dist"
dist.mkdir(exist_ok=True)
for name, draw in IDEAS.items():
    for tone, colors in TONES.items():
        (dist / f"{name}-{tone}.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><rect width="{W}" height="{H}" fill="{colors[0]}"/>{draw(*colors)}</svg>\n')
