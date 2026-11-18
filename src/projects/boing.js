// The project page's boing scroll (src/sections/project-detail.js): the page's blocks (its image, every gallery tile,
// its text) follow the scroll on the room's gooey spring (project-list.js: w 14, z 0.65, one small overshoot). While
// it scrolls they lag a little behind it (about 43 ms of its speed) and stretch slightly along it from their trailing
// edge; when it stops they catch up, overshoot once and settle, together. Transforms only (translateY, scaleY), so the
// live tiles keep running and nothing lays out again. A frame loop only while it moves (none at rest); off with
// reduced motion.
const BLOCKS = '.pd-img, .pd-gal .pd-tile, section.pw-gal figure[data-tile], .pd-over';
const W = 14, Z = 0.65, LAG_S = 0.043, MAX_LAG = 70, MAX_STRETCH = 0.05, FAST = 3000;   // FAST: px/s at the full stretch

export function createBoing(scroller, { reducedMotion = false } = {}) {
  const st = { y: 0, vy: 0, s: 0, vs: 0, v: 0, lastY: 0, lastT: 0, raf: 0, last: 0, els: [] };
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  function reset() {
    for (const e of st.els) { e.style.transform = ''; e.style.transformOrigin = ''; e.style.willChange = ''; }
    st.els = []; st.y = st.vy = st.s = st.vs = st.v = 0; st.last = 0;   // (lastT/lastY kept: the next scroll measures its speed)
  }
  function tick(now) {
    st.raf = 0;
    const dt = clamp((now - (st.last || now)) / 1000, 0.001, 0.05); st.last = now;
    if (now - st.lastT > 60) st.v *= Math.exp(-dt / 0.05);           // no scroll lately: its speed falls away
    const ty = clamp(st.v * LAG_S, -MAX_LAG, MAX_LAG), ts = clamp(Math.abs(st.v) / FAST, 0, 1) * MAX_STRETCH;
    for (let n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n; n > 0; n--) {
      st.vy += (W * W * (ty - st.y) - 2 * Z * W * st.vy) * h; st.y += st.vy * h;
      st.vs += (W * W * (ts - st.s) - 2 * Z * W * st.vs) * h; st.s += st.vs * h;
    }
    const moving = now - st.lastT < 100 || Math.abs(st.y) > 0.05 || Math.abs(st.vy) > 0.5 || Math.abs(st.s) > 1e-4 || Math.abs(st.vs) > 1e-3 || Math.abs(st.v) > 2;
    if (!moving) { reset(); return; }
    const origin = st.v >= 0 ? '50% 100%' : '50% 0%';                // (the trailing edge: below when it scrolls down)
    const tf = `translate3d(0, ${st.y.toFixed(2)}px, 0) scaleY(${(1 + st.s).toFixed(4)})`;
    for (const e of st.els) { e.style.transformOrigin = origin; e.style.transform = tf; }
    st.raf = requestAnimationFrame(tick);
  }
  function onScroll() {
    if (reducedMotion || scroller.hidden) return;
    const now = performance.now(), y = scroller.scrollTop;
    if (st.lastT && now - st.lastT < 100) st.v = st.v * 0.6 + 0.4 * (y - st.lastY) / Math.max(0.001, (now - st.lastT) / 1000);
    st.lastY = y; st.lastT = now;
    if (!st.raf) {
      if (!st.els.length) { st.els = [...scroller.querySelectorAll(BLOCKS)]; for (const e of st.els) e.style.willChange = 'transform'; }
      st.raf = requestAnimationFrame(tick);
    }
  }
  scroller.addEventListener('scroll', onScroll, { passive: true });
  return {
    stop() { if (st.raf) cancelAnimationFrame(st.raf); st.raf = 0; reset(); },   // (a close: the page as laid out)
  };
}
