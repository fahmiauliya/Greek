# Builds src/hero-v7-reveal3.js from src/hero-v7-reveal2.js: the same reveal and hover, but the cursor's
# light no longer brightens the stone (no radial glow on the wall); it still lights the metal, so the
# carvings turn shiny exactly as before. Reuses reveal2's frames and maps. Run: python3 build_hero_v7_reveal3_js.py
import pathlib
s = pathlib.Path('src/hero-v7-reveal2.js').read_text(encoding='utf-8')
def rep(old, new):
    global s
    k = s.count(old)
    if k != 1: raise SystemExit('found %d times:\n%s' % (k, old[:120]))
    s = s.replace(old, new)
rep("document.title = 'Greek hero v7 reveal 2';", "document.title = 'Greek hero v7 reveal 3';")
rep("  stoneGain: 0.30,         // how much the torch brightens the stone",
    "  stoneGain: 0.0,          // reveal3: the cursor's light leaves the stone as baked (no glow); it still lights the metal")
pathlib.Path('src/hero-v7-reveal3.js').write_text(s, encoding='utf-8')
print('src/hero-v7-reveal3.js written')
