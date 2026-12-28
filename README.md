# overspace.co

Static site, served by GitHub Pages from `main`. No build tooling needed to host it.

## Editing content

Copy lives in two files:

- **`scripts/content.py`**: home page, case studies, team, monthly capacity.
- **`scripts/services.py`**: the service pages (`services/<slug>.html`) and `approach.html`.

Add a service page only for a real service with a case study behind it. Google treats a page per search phrase as spam.
`llms.txt` is written by hand, so update it when services, capacity or positioning change.

After editing, regenerate the pages:

```sh
python3 scripts/build.py
```

This rewrites every page, plus `sitemap.xml` and `robots.txt`.
Commit the generated HTML along with your change.

## Monthly capacity

Edit `CAPACITY` at the top of `scripts/content.py`, then run the build:

```py
CAPACITY = {"per_month": 4, "booked": 4, "next": "mid-January"}
```

The horizon on the home page and the moons on the contact page follow it.
If `booked` drops below `per_month`, they say how many slots are open this month.

## How the pages work

The design is called Altitude. The same 20 project pictures stay on the page the whole time, and each page gives
them new places and sizes, so moving between pages reads as going up or down.

- Every page is a complete HTML file with its own address, its full text, all the projects and the footer. It reads fine without JavaScript.
- `assets/js/altitude.js` moves the pictures (`plan` has one function per level), fetches the next page on click and swaps the text. If that fails, the browser loads the page normally.
- `assets/css/altitude.css` has all styles. Light and dark follow the visitor's device.
- Small extras: the logo on the home page takes you one step further out, the `-` and `+` keys go up and down a level, and arrow keys move between designers in the profile sheet.

## Adding a project

Add it to `CASES` in `scripts/content.py`, with images in `assets/work/<slug>/` (WebP).
Export pictures at 1650px wide or more (1440 for one of a pair): the build shows them at half their pixels at most, so they stay sharp on
retina screens. A narrower file shows smaller, and one of 2800px or more gets the whole width.
The cover also needs a copy 480px wide called `cover-480.webp` in the same folder.

### Showreel

If a project has a showreel, it is the cover: it plays on the Work page and above the title of the case study, and nowhere else.
Put these in `assets/work/<slug>/` and set `"cover": "assets/work/<slug>/showreel.webp"`. The build finds the video by its name.

- `showreel.mp4`: silent, 2560x1440, about 5 MB, with a clear end.
- `showreel-small.mp4`: the same at 1280px, about 2 MB, for the Work page and phones.
- `showreel.webp`: its first frame, and `cover-480.webp` made from it.

It plays once, when it comes on screen, with a button to pause or replay. Visitors who prefer less motion see the first frame.
The Work page crops the sides a little, so keep the action near the middle.

### Videos further down

A picture can be a short silent video. Put `x.mp4` next to `x.webp`, its first frame, and add `"video": True` to the picture in
`content.py`. Both are 1600px wide, for the same reason, or 2560px
to fill the page. A big one can have a lighter copy for phones, called `x-small.mp4`. The page plays it once, when it comes on screen, and then offers a replay.
Visitors who prefer less motion see the first frame and a play button. Show one moment per video, with a clear end.

## Preview locally

```sh
python3 scripts/serve.py   # then open http://localhost:4190
```

## Favicon

`favicon.svg` is the logo in black, and turns white when the device is in dark mode. Browsers that can't show it get
`favicon.ico`, a white logo on a black tile. `apple-touch-icon.png` is for phone home screens.

## Share image

`share.jpg` (1200 x 630) is what chat apps show when someone shares any page. Give a new version a new file name in
`SITE["og_image"]`, because chat apps keep the old picture for a while.

## Left from the previous design

`assets/css/{site,orbit,versions,logo,edge}.css` and `assets/js/{site,console,edge,tweaks}.js` are no longer used by any page.
They stay for now so that pages still in a browser's cache keep working, and can be deleted later.
