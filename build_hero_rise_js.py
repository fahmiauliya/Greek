# Builds src/hero-v5-rise.js from src/hero-v5.js by exact replacements (v5's own files stay as they are).
# The intro: the plain wall (frame 0) shows at once; when every frame has loaded it holds 0.5 s, then the
# whole carving rises out of the wall together over 1.8 s (easeOutCubic), drawn by blending the two nearest
# height frames (f = i/23, rendered in Blender, same light). The last frame is v5's own plaster, so the
# hand-over to the static v5 page is exact. The torch and metal hover start only after that; the cursor
# is ignored during the intro. Plays once per load. prefers-reduced-motion (or ?nointro) shows v5 at once.
# Run: python3 build_hero_rise_js.py
import pathlib

s = pathlib.Path('src/hero-v5.js').read_text(encoding='utf-8')
def rep(old, new):
    global s
    k = s.count(old)
    if k != 1: raise SystemExit('found %d times:\n%s' % (k, old[:160]))
    s = s.replace(old, new)

rep("document.title = 'Greek hero v5';", "document.title = 'Greek hero v5 rise';")

# shader: during the intro, draw the blend of two height frames and nothing else
rep("    plaster: U(null), normalMap: U(null),", "    introA: U(null), introB: U(null), introMix: U(0), introOn: U(0),\n    plaster: U(null), normalMap: U(null),")
rep("    uniform sampler2D plaster, normalMap, shapeNormal, heightMap, foldMap, mask, trail;\n",
    "    uniform sampler2D plaster, normalMap, shapeNormal, heightMap, foldMap, mask, trail;\n    uniform sampler2D introA, introB;\n    uniform float introMix, introOn;\n")
rep("      vec3 stone = toLinear(texture2D(plaster, tuv).rgb);\n",
    "      if (introOn > 0.5) {                     // the rise: two neighbouring height frames, blended\n"
    "        gl_FragColor = vec4(mix(texture2D(introA, tuv).rgb, texture2D(introB, tuv).rgb, introMix), 1.0);\n"
    "        return;\n      }\n"
    "      vec3 stone = toLinear(texture2D(plaster, tuv).rgb);\n")

# the cursor is ignored until the carving has risen
rep("function addPoint(e) {\n", "function addPoint(e) {\n  if (intro && !intro.done) return;\n")

# the intro clock, run from the render loop
rep("function frame() { step(); requestAnimationFrame(frame); }",
    """// ---------------------------------------------------------------- the rise
const RISE_N = 24, HOLD = 0.5, DUR = 1.8;
const REDUCED = params.has('nointro') || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const intro = REDUCED || MANUAL ? null : { frames: new Array(RISE_N).fill(null), loaded: 0, t0: null, done: false };
const easeOutCubic = (u) => 1 - Math.pow(1 - u, 3);
function introTick() {
  const s = showMat.uniforms, f0 = intro.frames[0];
  if (!f0) return false;
  s.introOn.value = 1;
  let x = 0;
  if (intro.loaded === RISE_N && window.__hero.ready) {
    const now = performance.now() / 1000;
    if (intro.t0 === null) intro.t0 = now;
    const u = (now - intro.t0 - HOLD) / DUR;
    if (u >= 1) {                                         // the last frame is v5's own plaster: hand over
      intro.done = true; s.introOn.value = 0;
      for (let i = 0; i < RISE_N - 1; i++) intro.frames[i].dispose();
      return false;
    }
    x = easeOutCubic(Math.min(Math.max(u, 0), 1)) * (RISE_N - 1);
  }
  const a = Math.floor(x), b = Math.min(a + 1, RISE_N - 1);
  s.introA.value = intro.frames[a] || f0; s.introB.value = intro.frames[b] || f0; s.introMix.value = x - a;
  quad.material = showMat;
  renderer.setRenderTarget(null);
  renderer.render(scene, camera);
  return true;
}
function frame() {
  if (intro && !intro.done) { introTick(); lastT = clock(); }
  else if (window.__hero.ready) step();
  requestAnimationFrame(frame);
}""")

# loading: frame 0 first (shown at once), the other frames and the v5 maps in parallel
rep("  if (MANUAL) step(); else requestAnimationFrame(frame);\n});",
    """  if (MANUAL) step(); else if (!intro) requestAnimationFrame(frame);
});
if (intro) {
  const url = (i) => '/hero-v5-rise/frames/f' + String(i).padStart(2, '0') + '.jpg';
  load(url(0)).then((t) => {
    intro.frames[0] = t; intro.loaded++;
    requestAnimationFrame(frame);
    for (let i = 1; i < RISE_N; i++) load(url(i)).then((ti) => { intro.frames[i] = ti; intro.loaded++; });
  });
}""")

s = s.replace("'/hero-v5/", "'/hero-v5-rise/")
pathlib.Path('src/hero-v5-rise.js').write_text(s, encoding='utf-8')
print('src/hero-v5-rise.js written')
