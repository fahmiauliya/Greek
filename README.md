# Greek hero

A website hero background: a white Greek stone relief (the "Option 1, carved words" design) rendered in
Blender (Eevee, headless) from code and a depth pass of the design sketch, then shown live in the browser
with Three.js: a torch light and a metal hover on the carvings, an intro reveal, and a scroll-driven burn
transition into the next section. No photos or scanned textures: the stone, cracks, wear and maps are made
in code.

This repo also holds `b2-pot/`, the "Variant B2" Greek pot study whose stone recipe, light and hover the
hero is built on.

## Run

```bash
npm install
npm run dev          # Vite on http://localhost:5200 (this Mac only; `npm run dev:lan` opens it to the network)
npm run build        # dist/ (what Vercel deploys: vercel.json, Root Directory = the repo root)
npm test             # headless browser checks of the pages against their originals (a few minutes)
```

| Page | What it is |
|---|---|
| `index.html` | the site root: runs the scroll9 hero |
| `hero-v7-scroll9.html` | scroll8 plus a zoom-out during the scroll burn: the wall shrinks to 93% around the hole (the current version) |
| `hero-v7-scroll8.html` | the previous version: scroll7's look on the shared core, lighter maps, streamed intro, no drawing at rest, a still image when WebGL, a map or the intro fails |
| `hero-v7-scroll7.html` | the original v7: relief, intro reveal, hover, scroll burn into the 4-card section |
| `hero-v7-reveal5.html` | reveal4 on the shared core: same look, lighter maps, streamed intro, no drawing at rest |
| `hero-v7-reveal4.html` | the same relief with the intro reveal and hover, no scroll section |

Query flags: `?nointro` skips the reveal, `?manual` steps the clock (for tests). In the shared-core pages (scroll8, scroll9, reveal5) the test hooks
(`window.__hero`, `__burnTarget`, ...) exist only in dev or with `?manual`.

scroll7 and reveal4 load their maps from `public/hero-v7-reveal2/` (relief maps plus the 48 reveal frames).
scroll8 uses the same plaster, mask, relief.json and frames, plus `public/hero-v8/`: the height map as 8-bit
PNG (the browser reads the 16-bit one as 8-bit anyway) and normal, shape and fold as lossless WebP.
scroll8's code is `src/hero-core.js` (renderer, maps, stone pass, trail and torch, intro, idle loop) and
`src/hero-v7-scroll8.js` (the page and the burn), with the shaders in `src/glsl/` and `burn7.glsl`.
`out/` holds the 1:1 hover demo videos (8 s loop and a 16 s version).

## B2 pot (`b2-pot/`)

```bash
cd b2-pot && npm install && npm run dev   # Vite on http://localhost:5199
```

Pages: `v4b2.html` (Variant B2), `v4b2-rest.html` (the same, drawing only while the hover moves) and
`index.html` (the first pot). Maps are in `b2-pot/public/`.
Rebuild the B2 maps with `blender -b -P make_cave_b2.py -- public/v4b2 final`.

## Rebuild the hero relief (Blender, headless, CPU)

```bash
python3 -m venv .venv && .venv/bin/pip install torch transformers pillow numpy scipy opencv-python
.venv/bin/python -I make_clean.py                                                  # ref/ -> work/ panel, words, no-words
HF_HOME=.hf .venv/bin/python -I run_depth.py work/no-words.png work/depth.npy        # Depth Anything V2 Small
HF_HOME=.hf .venv/bin/python -I run_depth.py work/no-words.png work/depth_hi.npy 1274
HF_HOME=.hf .venv/bin/python -I make_sides.py ref/b-side-pieces-3840x1920.png        # side figures
.venv/bin/python -I make_core.py                                                    # work/core/ shape arrays (both sizes)
.venv/bin/python -I make_hero_v7_height.py 3840 1920                                # v7 height field
python3 build_make_hero.py                                                         # make_hero.py from b2-pot/make_cave_b2.py
bash render_reveal2.sh                                                             # v7 bake + 48 reveal frames (v7_env.sh)
```

`make_hero_v5_height.py` (run by the v7 step) reads the core arrays in `work/core/` (`*_3840.npy`,
`*_2560.npy`, about 240 MB, not in the repo). `make_core.py` writes them from `work/core/h_v2.py` and
`work/core/h_bust.py` (checked at 2560: the v2 arrays come out identical; the bust arrays are identical inside
the bust box, the only part `make_hero_v5_height.py` takes from them).

The page scripts in `src/` are the final versions; edit them directly. `burn7.glsl` is the burn shader:
scroll8 imports it (with `src/glsl/burn7-noise.glsl`), scroll7 has the same code inlined.

## History

This repo starts clean at the current version (tag `v7-scroll7`). Earlier versions (v1 to v7-scroll6, the
old B2 variants, test renders) are archived outside the repo.
