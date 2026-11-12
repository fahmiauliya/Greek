# Builds src/hero-v7-reveal2.js from src/hero-v7.js (v7's own files stay as they are).
# reveal2: all frames at the final 4096x2176 (the grain matches v7 exactly, no jump at the hand-over),
# the trail pass is warmed up during the intro, and the frames are freed a second after the swap.
# The intro: the clean wall shows at once (wall colour and a poster first, then frame 0, zoomed to 94%).
# When every frame is loaded and uploaded, each carving blooms out of the wall from its own centre, one after
# another (48 Blender height frames over T_END seconds, played in real time and blended with the next), while
# the view eases from 94% to 100% using the rendered margin. The last frame is v7's own plaster, so the
# hand-over is exact; then the torch and metal hover start. The cursor is ignored during the intro.
# Plays once per load. prefers-reduced-motion (or ?nointro) shows v7 at once.
# Run: python3 build_hero_v7_reveal_js.py
import json, pathlib

meta = json.load(open('work/reveal_meta.json'))
T_END = round(meta['t_end'], 3)
s = pathlib.Path('src/hero-v7.js').read_text(encoding='utf-8')
def rep(old, new):
    global s
    k = s.count(old)
    if k != 1: raise SystemExit('found %d times:\n%s' % (k, old[:160]))
    s = s.replace(old, new)

rep("document.title = 'Greek hero v7';", "document.title = 'Greek hero v7 reveal 2';")
rep("  html, body { margin: 0; height: 100%; background: #e9e9e8; overflow: hidden; }",
    "  html, body { margin: 0; height: 100%; background: #ecebe9 url(/hero-v7-reveal2/frames/f00.jpg) no-repeat; overflow: hidden; }")
rep("    core: U(new THREE.Vector4(...CORE)), zoom: U(1),",
    "    core: U(new THREE.Vector4(...CORE)), zoom: U(1),\n    introA: U(null), introB: U(null), introMix: U(0), introOn: U(0),")
rep("    uniform float zoom;", "    uniform float zoom;\n    uniform sampler2D introA, introB;\n    uniform float introMix, introOn;")
rep("      vec2 muv = core.xy + tuv * core.zw;            // where the frame sits in the v7 maps\n",
    "      vec2 muv = core.xy + tuv * core.zw;            // where the frame sits in the v7 maps\n"
    "      if (introOn > 0.5) {                           // the reveal: two neighbouring Blender frames, blended\n"
    "        gl_FragColor = vec4(mix(texture2D(introA, muv).rgb, texture2D(introB, muv).rgb, introMix), 1.0);\n"
    "        return;\n      }\n")
rep("function addPoint(e) {\n", "function addPoint(e) {\n  if (intro && !intro.done) return;\n")

# the poster sits exactly where the zoomed-out frame 0 will be drawn
rep("  showMat.uniforms.fit.value.set(fit.x, fit.y, fit.w, fit.h);\n",
    "  showMat.uniforms.fit.value.set(fit.x, fit.y, fit.w, fit.h);\n"
    "  const z = window.__introZoom || 1;                // the poster sits where frame 0 is drawn\n"
    "  const pw = fit.w * z / CORE[2], ph = fit.h * z / CORE[3];\n"
    "  document.body.style.backgroundSize = pw + 'px ' + ph + 'px';\n"
    "  document.body.style.backgroundPosition = (fit.x + fit.w / 2 - pw / 2) + 'px ' + (fit.y + fit.h / 2 - ph / 2) + 'px';\n")
rep("const IMG_ASPECT = 2;", "const ZOOM0 = 0.94;\nconst IMG_ASPECT = 2;")

rep("function frame() { step(); requestAnimationFrame(frame); }",
    """// ---------------------------------------------------------------- the reveal
const REV_N = 48, T_END = %s, HOLD = 0.3;
const REDUCED = params.has('nointro') || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const intro = REDUCED || MANUAL ? null : { frames: new Array(REV_N).fill(null), loaded: 0, t0: null, done: false, uploaded: false };
if (intro) { window.__introZoom = ZOOM0; resize(); }
const easeOutCubic = (u) => 1 - Math.pow(1 - u, 3);
function introTick() {
  const s = showMat.uniforms, f0 = intro.frames[0];
  if (!f0) return;
  s.introOn.value = 1;
  let t = 0;
  if (intro.loaded === REV_N && window.__hero.ready) {
    if (!intro.uploaded) {
      intro.frames.forEach((f) => renderer.initTexture(f));
      trailMat.uniforms.prev.value = rtA.texture; trailMat.uniforms.count.value = 0;   // warm up the trail pass now, not at the swap
      quad.material = trailMat; renderer.setRenderTarget(rtB); renderer.render(scene, camera); renderer.setRenderTarget(null);
      intro.uploaded = true;
    }
    const now = performance.now() / 1000;
    if (intro.t0 === null) intro.t0 = now + HOLD;
    t = Math.max(0, now - intro.t0);
    if (t >= T_END) {                                     // the last frame is v7's own plaster: hand over
      intro.done = true; s.introOn.value = 0; s.zoom.value = 1; window.__introZoom = 1; resize();
      TUNE.torchFade = 0.4;                                  // the torch comes in softly once the cursor moves
      setTimeout(() => { for (let i = 0; i < REV_N - 1; i++) intro.frames[i].dispose(); }, 1000);   // after the swap, not in it
      return;
    }
  }
  const x = (t / T_END) * (REV_N - 1);
  const a = Math.floor(x), b = Math.min(a + 1, REV_N - 1);
  s.introA.value = intro.frames[a] || f0; s.introB.value = intro.frames[b] || f0; s.introMix.value = x - a;
  s.zoom.value = ZOOM0 + (1 - ZOOM0) * easeOutCubic(Math.min(t / T_END, 1));   // lands as the last carving settles
  quad.material = showMat;
  renderer.setRenderTarget(null);
  renderer.render(scene, camera);
}
function frame() {
  if (intro && !intro.done) { introTick(); lastT = clock(); }
  else if (window.__hero.ready) step();
  requestAnimationFrame(frame);
}""" % T_END)

rep("  if (MANUAL) step(); else requestAnimationFrame(frame);\n});",
    """  if (MANUAL) step(); else if (!intro) requestAnimationFrame(frame);
});
if (intro) {
  const url = (i) => '/hero-v7-reveal2/frames/f' + String(i).padStart(2, '0') + '.jpg';
  load(url(0)).then((t) => {
    intro.frames[0] = t; intro.loaded++;
    resize();
    requestAnimationFrame(frame);
    for (let i = 1; i < REV_N; i++) load(url(i)).then((ti) => { intro.frames[i] = ti; intro.loaded++; });
  });
} else { document.body.style.backgroundImage = 'none'; }""")
s = s.replace("'/hero-v7/", "'/hero-v7-reveal2/")
pathlib.Path('src/hero-v7-reveal2.js').write_text(s, encoding='utf-8')
print('src/hero-v7-reveal2.js written, T_END', T_END)
