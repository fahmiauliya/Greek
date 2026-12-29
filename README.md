# Greek hero

A website hero background: a white Greek stone relief (the "Option 1, carved words" design) rendered in
Blender (Eevee, headless) from code and a depth pass of the design sketch, then shown live in the browser
with Three.js: a torch light and a metal hover on the carvings, an intro reveal, and a scroll-driven burn
transition into the next section. No photos or scanned textures: the stone, cracks, wear and maps are made
in code.

## Run

```bash
npm install
npm run dev          # http://localhost:5200 (this Mac only; `npm run dev:lan` opens it to the network)
npm run build        # dist/: what Vercel deploys (vercel.json; Vercel Root Directory = the repo root)
npm run preview      # serves dist/ on http://localhost:5200
npm test             # headless browser checks of the pages (a few minutes; TEST_ONLY=... to narrow it)
```

## Caching (vercel.json)

`/assets/*` (hashed by the build), `/hero-v8/*` and `/hero-v7-reveal2/*` are cached for a year as immutable:
the image folders are versioned by name, so **never change a file in them in place**; put a new bake in a new
folder (`hero-v9/`) and point `src/core/hero-core.js` at it. `/intro/*` (font, icons) is not versioned: one hour,
then revalidated in the background. The HTML keeps Vercel's default (always revalidated).

## Load order

Intro frame 0 comes first: it is the body's fixed background (the poster) and, for Chrome's LCP, also an `<img>`
copy in `index.html` (`#hero-poster`), inside a wrapper 1 px smaller than the window at the same size and place,
the same pixels (Chrome takes neither a background nor an image filling the whole window as the LCP). The copy
goes on the first scroll, for the still image and without the intro; `POSTER_CSS` in `greek-hero.js` places both
before the script runs. The wall's maps (about 20 MB) are asked for
once frame 0 is on screen, then the other 47 frames; the reveal starts when all of them are in, as before.
The cards section shows only once the scroll burn starts.

## Folders

```
index.html            the home page (/)
pages/                one HTML file per page: pages/NAME.html is the URL /NAME (the build finds it by itself)
src/
  pages/              one small script per page: picks the sections and sets them up
  sections/           page parts: greek-hero.js (the hero, intro, hover, scroll burn), cards.js (the 4 cards),
                      intro-text.js (the name, role and links on the wall; INTRO_CONTACT at its top)
  core/               the shared hero engine: hero-core.js (renderer, maps, stone, torch and metal, intro,
                      idle loop), text-current.js (the cursor current: the intro text seen through stirred water; its tuning
                      at the top) and glsl/ (the shaders)
public/               images and maps, served as is (public/hero-v8/x.webp is the URL /hero-v8/x.webp)
tests/                npm test
tools/                the Python and Blender pipeline that makes the maps and the intro frames
```

| URL | Page | What it is |
|---|---|---|
| `/` | `index.html` | the home page (`src/pages/home.js`): the Greek hero with the intro text, the wall burning from six points into the dark stone room of project cards (concave bend, flat in the middle 70%; covers revealed from their centre outward, 15% strength at the window's edges; titles outline-then-fill from the word's middle; Recent Work = the Personal Website's 7 recent projects; only Beam and Bifrost open, the rest are relics), then the contact column rising out of the room 6vh under the last card |
| `/hero-v7-scroll11`, `/hero-v7-scroll13` | `pages/hero-v7-scroll11.html`, `pages/hero-v7-scroll13.html` | forward to `/` (keeping `?nointro`, `?cta=1`) |
| `/about` | `pages/about.html` | the About page on a flat colour (no WebGL, no image): the name, role and headings in the hero's capitals, the paragraphs in sentence case (15 px / 1.55, a 540 px column), Experience, Skills, Copy Email and the icons (`src/pages/about.js`). The hero's underlined "Fahmi" links here: its text reveal plays backwards (0.5 s), then this page's text rises the same way (an outline, then the ink, behind a liquid front); back, the hero's text rises again. Reduced motion: plain links |

Query flags: `?nointro` skips the reveal, `?manual` steps the clock (for tests). The test hooks
(`window.__hero`, `__burnTarget`, ...) exist only in dev or with `?manual`.

## Search engines and AI agents (`scripts/seo.mjs`)

Most crawlers and AI agents read the HTML as it arrives and run no JavaScript, and the wall draws the hero's words
in WebGL. So the words also go into the HTML, from `scripts/seo.mjs` (edit them there), by the `seo` plugin in
`vite.config.js`:

- `#static-content` in `index.html`: the name and role (the page's one `<h1>`), the two paragraphs, the About link,
  the projects with a page and the contact links (a `mailto:`), visually hidden as the hero's name and role are;
  `src/pages/home.js` removes it once the hero's own text is in, so a screen reader hears it once. With JavaScript
  off it shows as a plain column over the poster.
- JSON-LD on `/` and `/about` (Person with `sameAs`, WebSite, ProfilePage, the work list) and on each project page
  (WebPage, CreativeWork, BreadcrumbList).
- A page per project in the build: `beam.html` … is `index.html` with the project's title, description, canonical,
  JSON-LD and words (`/beam` is its address; in dev the same changes are made to the home page served there).
- `/sitemap.xml` (with each page's date: `updated` in `scripts/seo.mjs`, change it with the words) and `/llms.txt`.
  `public/robots.txt`: everything open, the sitemap, and a Content-Signal (search and AI answers yes, AI training no).
- Each page's words as Markdown, `index.md`, `about.md`, `beam.md` … (the About page's read from `pages/about.html`):
  an agent that asks for Markdown (`Accept: text/markdown`; browsers never do) gets it at the page's own address,
  `/`, `/about`, `/beam` … (`deploy/hostinger/.htaccess`, and the dev server the same way), with `Vary: Accept`.

`npm test` (TEST_ONLY=seo) checks the raw HTML: 500+ characters of text, one `<h1>`, the links, the JSON-LD, the
three files, the Markdown answers (and that a browser still gets the page), and that the hidden copy goes once the
page's script has run.

## Add a page

1. Copy `index.html` to `pages/NAME.html` (letters, numbers and `-`), change its `<title>`, and point its
   script at a new `src/pages/NAME.js`.
2. In `src/pages/NAME.js`, put the page together from sections, for example:

   ```js
   import { createCards } from '../sections/cards.js';
   import { mountGreekHero } from '../sections/greek-hero.js';

   const cards = createCards();
   mountGreekHero({ section: cards, wallEnd: 0.93 });   // wallEnd: the wall's size when the burn ends
   ```

   A new kind of block (a gallery, a text block) goes in `src/sections/` as its own file, so other pages can
   use it too. Plain page content can also be written straight into the HTML.
3. Open `localhost:5200/NAME`. `npm run build` picks the page up by itself (no config to edit), and on
   Vercel it is `/NAME` too.

To try a new hero version, make it a page (`pages/hero-v8-something.html`); once it is approved, point
`index.html` at it and delete the old one (git keeps it).

## The intro text (`src/sections/intro-text.js`)

The Figma block (Portfolio v1.0, frame 86:5) in Geist Regular 12px (Figma: 14px; the gaps, widths and icons are
Figma's; self-hosted font: `public/intro/fonts/`, OFL),
centred on the window's centre, the point the burn hole and the 93% zoom share. It is drawn into a canvas at
the device pixel ratio, which the composite pass (`composite9.frag.glsl`) lays on the stone before the burn,
so it zooms and burns with the wall and is 1:1 at rest (npm test checks it pixel for pixel). Real HTML sits in
the same place, invisible but selectable, clickable and read by screen readers, scaled with the wall and inert
once the hole has passed each piece. Without WebGL the HTML is shown instead, over the finished stone, and half
way down the hero the cards come in as plain pictures, as on phones (`lite-list.js`). Right after the intro's last
object it is revealed the intro's way: a wavy liquid front blooms from the block's centre (0.5 s across), and
behind it each pixel rises over 0.25 s (its shadows grow from flat, its ink comes in), about 1.4 s in all;
never a fade of the whole block. With `?nointro`, reduced motion or `?manual` it is simply there.

Fill in the email, LinkedIn and X addresses in `INTRO_CONTACT` at the top of the file; an empty one does
nothing. The icons are Figma's exports (`tools/ref/intro-icons/`) with their effects mirrored to the wall's
top-left light by `node tools/mirror_intro_icons.mjs` (writes `public/intro/icons/`).

## The appear sound (`src/core/sound.js`)

A quiet sound with the intro, made in code with Web Audio (no audio files, nothing fetched, no UI). Each of the
11 figures gets a low stone rise at its own reveal time (`t0` + 0 … 1.553 s, the starts of
`tools/make_reveal_times2.py`, seed 4): grainy noise through a low-pass that opens as it swells (0.32–0.42 s)
and closes as it settles, then a 35 ms settle tick (band-passed noise, 2.6–4 kHz); pitch, filter, level and
stereo place differ a little per figure. As the text blooms in, a short shimmer of air (two narrow band-passes,
5.6 and 7.9 kHz, gliding up 18%). One master gain (0.55) into a gentle limiter.

Browsers let audio start only after a click, so the context is tried once at the reveal's start: if it does not
run within 0.25 s it is closed and the intro plays silently (no `resume()`, so a later click never starts it
late). It is closed again once the shimmer is over, or when the tab is hidden. None with `?nointro`, `?manual` or
reduced motion. The hero reports two moments (`onIntroStart(t0)`, `onTextReveal()`) and draws nothing for it:
every frame is pixel-identical to the page without sound.

## Old versions

The old hero versions (scroll7, scroll8, reveal4, reveal5), the contact-section trials and the B2 pot study were in
`archive/` until Dec 27, 2026; they are in git history (tags `v7-scroll7`, `v7-scroll8`, `v7-reveal5`,
`b2-v4b2-rest`). The B2 pot's `make_cave_b2.py` is also in the Greek pot project next to this folder (`../`).

## Rebuild the hero relief (`tools/`, Blender headless, CPU)

Run these in `tools/` (`ref/` holds the design inputs, `work/` the arrays, `out/` the renders):

```bash
cd tools
python3 -m venv .venv && .venv/bin/pip install torch transformers pillow numpy scipy opencv-python
.venv/bin/python -I make_clean.py                                                  # ref/ -> work/ panel, words, no-words
HF_HOME=.hf .venv/bin/python -I run_depth.py work/no-words.png work/depth.npy        # Depth Anything V2 Small
HF_HOME=.hf .venv/bin/python -I run_depth.py work/no-words.png work/depth_hi.npy 1274
HF_HOME=.hf .venv/bin/python -I make_sides.py ref/b-side-pieces-3840x1920.png        # side figures
.venv/bin/python -I make_core.py                                                    # work/core/ shape arrays (both sizes)
.venv/bin/python -I make_hero_v7_height.py 3840 1920                                # v7 height field
python3 build_make_hero.py                                                         # make_hero.py from ../../make_cave_b2.py (the B2 pot)
bash render_reveal2.sh                                                             # v7 bake + 48 reveal frames (v7_env.sh)
```

The bake writes to `tools/out/`; the site's copies are in `public/hero-v7-reveal2/` (plaster, mask, the 48
frames) and `public/hero-v8/` (the maps: 8-bit height, normal, shape and fold). All maps are lossless WebP; the
mask and the 8-bit height were PNGs, re-encoded losslessly (identical pixels).

`make_hero_v5_height.py` (run by the v7 step) reads the core arrays in `work/core/` (`*_3840.npy`,
`*_2560.npy`, about 240 MB, not in the repo). `make_core.py` writes them from `work/core/h_v2.py` and
`work/core/h_bust.py` (checked at 2560: the v2 arrays come out identical; the bust arrays are identical inside
the bust box, the only part `make_hero_v5_height.py` takes from them).

The room columns (scroll 11, in progress): fahmi's two relief pictures (`ref/columns/col-left.png`, `col-right.png`,
cropped from his screenshots) go through the side figures' depth recipe (`make_sides.py --column`), the bake
(`make_hero.py` column mode, on the room's stone, in a 4608-wide frame so the grain matches the room at 100vh), once
with the column and once without (`RISE=0`, for its soft darkening on the wall), then into web files
(`make_sides.py --column-pack`: colour + alpha, normal, shape, and one aux map with height, fold and mask). All of it,
for new pictures too (same names), in one go:

```bash
for N in left right; do
  export COL_OBJ=0.040 COL_DETAIL=0.0035 COL_LIFT=1.9 COL_SHADOW=0.33 COL_SHADOW_R=40   # deeper carving, a little lighter, a light contact shadow
  HF_HOME=.hf HF_HUB_OFFLINE=1 .venv/bin/python -I make_sides.py --column $N ref/columns/col-$N.png
  for R in 1 0; do (source v7_env.sh; COLUMN=$N RISE=$R WHITE=0.7 ALBEDO=0.0131 FILL=0.2 KEY=2.15 SUN_Z=1.0 ROOM_FALLOFF=0.10 \
    ROOM_GRAIN=8.5 ROOM_FINE=1.5 ROOM_MID=0.65 ROOM_BROAD=2.9 CRACK_DIRT=0.5 N_WALL_CRACKS=0 \
    /Applications/Blender.app/Contents/MacOS/Blender -b -P make_hero.py -- out/col/$N-$([ $R = 1 ] && echo b || echo flat) column); done
  .venv/bin/python -I make_sides.py --column-pack $N out/col/$N-b out/col/$N-flat out/col/web
done
cp out/col/web/* ../public/room-columns/
```

`src/core/glsl/burn7.glsl` is the burn shader. `tools/out/` also holds the 1:1 hover demo videos (8 s loop and a 16 s version).

## History

This repo starts clean at tag `v7-scroll7`; later tags: `v7-scroll8`, `v7-reveal5`, `b2-v4b2-rest`, `v7-scroll9`.
Earlier versions (v1 to v7-scroll6, the old B2 variants, test renders) are archived outside the repo.
