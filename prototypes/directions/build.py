"""Builds the design-direction prototypes into dist/ (not committed).
Run:  python3 prototypes/directions/build.py
Copy comes from scripts/content.py, so it stays in step with the live site."""
import json, shutil, sys
from pathlib import Path
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
import content as c
import services as sv
from positioning import BIG, ORDER

DIST = HERE / "dist"
shutil.copytree(HERE / "src", DIST, dirs_exist_ok=True)
(DIST / "img").mkdir(exist_ok=True)

seen = {}
def figs(b):
    return [{"img": put(f["src"]), "cap": f["cap"], "half": f.get("half", False)} for f in b.get("figs", [])]

def put(src):
    """Copy an image once, at most 1400px wide. Returns [path, w, h]."""
    if src not in seen:
        im = Image.open(ROOT / src)
        if im.width > 1400:
            im = im.resize((1400, round(im.height * 1400 / im.width)), Image.LANCZOS)
        name = f"img/{len(seen) + 1}.webp"
        im.save(DIST / name, quality=84)
        seen[src] = [name, im.width, im.height]
    return seen[src]

cases = []
for x in c.CASES:
    big = BIG.get(x["slug"], {})
    cases.append({
        "slug": x["slug"], "client": big.get("client", x.get("name", x["client"])), "title": x["title"], "summary": x["summary"],
        "industry": x["industry"], "sectors": x["sectors"], "on": x["on"],
        "year": x.get("year", "").replace(" — ", " to "),
        "platform": x["platform"], "services": x["services"],
        "cover": put(x["cover"]), "pos": x["pos"], "thumb": put(x["cover"]),
        "frames": [put(f) + [p] for f, p in x["frames"]],
        "claim": big.get("claim", ""), "tile": big.get("tile", big.get("claim", x["title"])), "note": big.get("note", ""),
        "stats": [{"num": n, "text": t} for n, t in big["stats"]] if "stats" in big else x.get("stats", []),
        "blocks": [{"title": b["title"], "paras": big.get("paras", {}).get(b["title"], b.get("paras", [])), "points": b.get("points", []),
                    "figs": figs(b)}
                   for b in x["blocks"]],
    })
data = {
    "email": c.SITE["email"], "cases": cases, "order": ORDER,
    "sectors": [i["name"] for i in c.INDUSTRIES],
    "services": [{k: s[k] for k in ("name", "text", "chips", "page")} for s in c.SERVICES],
    "process": c.PROCESS, "principles": c.PRINCIPLES,
    "quotes": [{**{k: q[k] for k in ("quote", "name", "role", "case")}, "photo": put(q["photo"])} for q in c.TESTIMONIALS],
    "team": [{"name": t["name"], "role": t["role"], "city": t["city"], "bio": t["bio"], "about": t["about"], "id": t["name"].split()[0].lower(), "skills": t["skills"], "links": t["links"], "photo": put(t["photo"])} for t in c.TEAM],
    "pages": [{"slug": s["slug"], "name": s["name"], "title": " ".join(s["title"]), "short": s["short"], "lede": s["lede"],
               "ask": s["ask"], "what": s["what"], "when": s["when"], "get": s["get"], "faq": s["faq"], "related": s["related"], "source": s.get("source"),
               "blocks": [{"title": b["title"], "paras": b["paras"], "points": b.get("points", []), "figs": figs(b)} for b in s["blocks"]]} for s in sv.PAGES],
    "approach": sv.APPROACH, "social": c.SITE["social"],
}
(DIST / "data.js").write_text("window.DATA = " + json.dumps(data, ensure_ascii=False, indent=1) + ";\n")
print(len(cases), "projects,", sum(f.stat().st_size for f in DIST.rglob("*") if f.is_file()) // 1024, "KB")
