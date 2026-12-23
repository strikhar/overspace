# overspace.co

Static site, served by GitHub Pages from `main`. No build tooling needed to host it.

## Editing content

Copy lives in two files:

- **`scripts/content.py`**: home page, case studies, team, stats, industries.
- **`scripts/services.py`**: the service pages (`services/<slug>.html`) and `approach.html`.

Add a service page only for a real service with a case study behind it. Google treats a page per search phrase as spam.
`llms.txt` is written by hand, so update it when services or positioning change.

After editing, regenerate the pages:

```sh
python3 scripts/build.py
```

This rewrites every page, plus `sitemap.xml` and `robots.txt`.
Commit the generated HTML along with your change.

## Monthly capacity

Edit the three lines at the top of `assets/js/site.js`:

```js
perMonth: 4,
booked: 4,
nextOpening: "mid-January",
```

The nav pill, the availability board and the contact section all update from these lines.
If `booked` drops below `perMonth`, the site switches to "N slots open" automatically.

## Structure

- `assets/css/site.css`: design tokens and all styles. Light and dark follow the device setting.
- `assets/js/site.js`: Selected work prints, screenshot zoom, reveals, clocks, filters, page transitions. No dependencies.
- `assets/work/<slug>/`: case-study images (WebP).
- `assets/team/`: team photos. Add a path to `photo` in `TEAM` in `content.py`.

## Preview locally

```sh
python3 scripts/serve.py   # then open http://localhost:4190
```

## Comparing design versions (tweaks panel)

`assets/css/versions.css` holds the design versions. **Bold** (after Büro) is the default, set by `data-v="bold"` in `head()` in `scripts/build.py`. The others are **Calm** (after COLLINS), **Warm** (after OFF+BRAND), **Orbit**, and `base`, the original.

A panel in the bottom-right corner switches version, page edges, motion, hero alignment, starfield and light/dark. It shows on localhost, or on any host with `?tweaks` (remembered until you press "Hide panel"). Visitors without the flag see Bold.

Selected work on the home page shows the first `HOME_CASES` projects in `CASES`, using the first three `frames` of each (so a project there needs three).
The Work page shows all of them. Its filters come from `on` (Web, Mobile) and `sectors` (names from `INDUSTRIES`) on each project.

Links can set a version directly: `?v=calm`, `?v=bold&edge=wide`, `?v=warm&theme=dark`.

### Logo and cursor
The logo is the original O with a bar over it, on its own: `--mark` in `assets/css/logo.css`.
With a mouse, a thin ring follows the pointer, snaps around links and buttons, and opens into a label over
anything with `data-cursor="…"`. It is off for touch and reduced motion (`cursor()` in `assets/js/site.js`).

### Black edge and background
`assets/css/edge.css` sets the size (`--edge`) and corners (`--edge-r`); `assets/js/edge.js` draws the moving light.
The same picture shows in the edge and behind the footer, and nowhere else. Reduced motion gets a still frame. `?frame=off` hides it.

### Team cards
Each person in `TEAM` (`scripts/content.py`) gets a card and a dialog on `studio.html`. Photos go in `assets/team/`.

### Orbit version and the console header
`?v=orbit` opens it; `?head=console` puts its header on any other version. Styles are in `assets/css/orbit.css`,
behaviour in `assets/js/console.js`, markup in `console()` and `orbit()` in `scripts/build.py`.
Visitors pick a world (`?world=moon|mars|earth|saturn|neptune|jupiter`). Its surface gravity sets how long the
orbit coasts and how reveals move; its colour becomes the accent. To change one, edit `WORLDS` in `console.js`
and `build.py`, and the `data-world` rules in `orbit.css`. Sound is generated in the browser and only starts on a click.
