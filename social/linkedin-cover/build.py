"""LinkedIn company page covers: one shape from the logo and soft light, no text.
Run:  python3 social/linkedin-cover/build.py
Writes 3024 x 512 PNGs (2x) into dist/.
Covers are 1512 x 256. The logo covers x 45-286 from y 134 down on desktop, up to about x 350 on phones."""
from pathlib import Path
import numpy as np
from PIL import Image

W, H, S = 1512, 256, 2
Y, X = np.mgrid[0:H * S, 0:W * S].astype(np.float32)
X = (X + .5) / S; Y = (Y + .5) / S
BLACK, WHITE, ORANGE, COOL = (np.array(c, np.float32) for c in ((16, 18, 20), (238, 240, 241), (232, 85, 43), (150, 166, 178)))
rng = np.random.default_rng(7)

def edge(d):
    """Signed distance (positive inside) to smooth coverage."""
    return np.clip(d * S + .5, 0, 1)

def mix(a, b, t):
    return a + (b - a) * t[..., None]

def mark(cx, cy, r):
    """Coverage of the logo's ring and bar, in their own proportions."""
    k = r / 39.25; d = np.hypot(X - cx, Y - cy)
    ring = np.minimum(edge(r - d), edge(d - 20.86 * k))
    top = cy - 56.75 * k
    bar = edge(np.minimum(np.minimum(X - (cx - 19.18 * k), cx + 19.18 * k - X), np.minimum(Y - top, top + 13.23 * k - Y)))
    return ring, bar, top + 13.23 * k

def dawn(glow=ORANGE):  # the edge of a planet, just before the light comes
    r, cx, top = 2600, 1010, 150
    d = r - np.hypot(X - cx, Y - (top + r))       # positive below the horizon
    along = np.exp(-((X - cx) / 330) ** 2)
    up = np.maximum(-d, 0)
    sky = along * (.75 * np.exp(-up / 9) + .32 * np.exp(-up / 42)) * edge(-d)
    im = mix(np.broadcast_to(BLACK, (*X.shape, 3)), glow, np.clip(sky, 0, 1))
    line = np.exp(-(d / 1.3) ** 2) * np.exp(-((X - cx) / 250) ** 2)
    return mix(im, WHITE, line)

def lamp():  # the bar is a lamp, and the ring below only shows where its light lands
    cx, cy, r = 1060, 300, 172
    ring, bar, under = mark(cx, cy, r)
    fall = np.exp(-(np.hypot((X - cx) * .8, Y - under) / 78) ** 1.5)
    im = mix(np.broadcast_to(BLACK, (*X.shape, 3)), WHITE, ring * (.035 + .8 * fall))
    return mix(im, WHITE, bar)

dist = Path(__file__).resolve().parent / "dist"
dist.mkdir(exist_ok=True)
for name, draw in {"1-dawn": dawn, "2-dawn-white": lambda: dawn(COOL), "3-lamp": lamp}.items():
    im = draw() + rng.uniform(-.9, .9, X.shape)[..., None]  # fine grain, so the fades don't band
    Image.fromarray(np.clip(im + .5, 0, 255).astype(np.uint8)).save(dist / f"{name}.png")
