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
npm run dev          # Vite on http://localhost:5200
```

| Page | What it is |
|---|---|
| `hero-v7-scroll7.html` | the current version: relief, intro reveal, hover, scroll burn into the 4-card section |
| `hero-v7-reveal4.html` | the same relief with the intro reveal and hover, no scroll section |

Query flags: `?nointro` skips the reveal, `?manual` steps the clock (for tests).

Both pages load their maps from `public/hero-v7-reveal2/` (relief maps plus the 48 reveal frames).
`out/` holds the 1:1 hover demo videos (8 s loop and a 16 s version).

## B2 pot (`b2-pot/`)

```bash
cd b2-pot && npm install && npm run dev   # Vite on http://localhost:5199
```

Pages: `v4b2.html` (Variant B2) and `index.html` (the first pot). Maps are in `b2-pot/public/`.
Rebuild the B2 maps with `blender -b -P make_cave_b2.py -- public/v4b2 final`.

## Rebuild the hero relief (Blender, headless, CPU)

```bash
python3 -m venv .venv && .venv/bin/pip install torch transformers pillow numpy scipy opencv-python
.venv/bin/python -I make_clean.py                                                  # ref/ -> work/ panel, words, no-words
HF_HOME=.hf .venv/bin/python -I run_depth.py work/no-words.png work/depth.npy        # Depth Anything V2 Small
HF_HOME=.hf .venv/bin/python -I run_depth.py work/no-words.png work/depth_hi.npy 1274
HF_HOME=.hf .venv/bin/python -I make_sides.py ref/b-side-pieces-3840x1920.png        # side figures
.venv/bin/python -I make_hero_v7_height.py 3840 1920                                # v7 height field
python3 build_make_hero.py                                                         # make_hero.py from b2-pot/make_cave_b2.py
bash render_reveal2.sh                                                             # v7 bake + 48 reveal frames (v7_env.sh)
```

`make_hero_v5_height.py` (run by the v7 step) also reads the core arrays in `work/core/` (`*_3840.npy`,
`*_2560.npy`). They are large and not in the repo, so keep them next to a checkout when rebuilding.
`make_hero_height.py` and `work/core/h_*.py` hold the shape code those arrays came from.

The page scripts in `src/` are the final versions; edit them directly. `burn7.glsl` is the burn shader that
is inlined in `src/hero-v7-scroll7.js`.

## History

This repo starts clean at the current version (tag `v7-scroll7`). Earlier versions (v1 to v7-scroll6, the
old B2 variants, test renders) are archived outside the repo.
