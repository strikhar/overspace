# overspace.co

Static site, served by GitHub Pages from `main`. No build tooling needed to host it.

## Editing content

All copy (case studies, team, services, stats, industries) lives in **`scripts/content.py`**.
After editing it, regenerate the pages:

```sh
python3 scripts/build.py
```

This rewrites `index.html`, `studio.html`, `work/index.html` and `work/<slug>.html`.
Commit the generated HTML along with your change.

## Monthly capacity

Edit the three lines at the top of `assets/js/site.js`:

```js
perMonth: 4,
booked: 4,
nextOpening: "February 2027",
```

The nav pill, the availability board and the contact section all update from these lines.
If `booked` drops below `perMonth`, the site switches to "N slots open" automatically.

## Structure

- `assets/css/site.css`: design tokens and all styles. Light and dark follow the device setting.
- `assets/js/site.js`: starfield, scroll warp, reveals, clocks, filters, page transitions. No dependencies.
- `assets/work/<slug>/`: case-study images (WebP).
- `assets/team/`: team photos. Add a path to `photo` in `TEAM` in `content.py`.

## Preview locally

```sh
python3 -m http.server 8000   # then open http://localhost:8000
```
