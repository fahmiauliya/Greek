// The blotch appear for HTML text (fahmi, Nov 24: "this effect on every page that has text"): the hero text's reveal
// (composite9.frag.glsl inkUp) for a block of the page, drawn as a CSS mask. Each point of a block: a = big(u) x
// fine(u) (a large noise gives each region its own start and rise, a fine one breaks it into fragments that close up),
// u over D s; the mask is drawn at 1/STEP. From src/pages/about.js (its blocks unchanged), shared by the project pages
// (project-detail.js) and the contact section (project-cta.js).
// - reveal(el, dir, done, dur): in (1) or out (-1, its own seed), from the start; an object with __relief.appear(u)
//   (a carved plaque) is driven through it instead.
// - rowTo(el, dir): in or out from wherever it is (the same blotches both ways), out over ROW_OUT s.
// - hide(el) / show(el): at once. watch(els, opts): each in as it scrolls into view, out again when scrolled back up
//   past it (opts.reverse), hidden until then.
export const D = 1.4, STEP = 3;
// (Dec 3, phones: late frames on the way to the contact section) a mask's canvas is read back every frame (toDataURL): kept
// in the CPU's memory on touch screens, the same pixels without the wait for the GPU
export const MASK2D = { willReadFrequently: !!(window.matchMedia && window.matchMedia('(hover: none)').matches) };
const hash = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1); return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 2 - 1; };
const even = (n) => { n = Math.min(Math.max(0.5 + 0.8 * n, 0), 1); return 0.5 - Math.sin(Math.asin(1 - 2 * n) / 3); };
const ss = (a, b, x) => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t); };
export const HIDE = 'linear-gradient(transparent, transparent)';
export function setMask(el, url, w = 0, h = 0) {
  el.style.webkitMaskImage = el.style.maskImage = url;
  if (!url || url === HIDE) return;
  el.style.webkitMaskSize = el.style.maskSize = `${w}px ${h}px`; el.style.webkitMaskRepeat = el.style.maskRepeat = 'no-repeat';
}
export function fields(el, w, h, seed) {
  const key = w + 'x' + h + ':' + seed;
  if (el.__F && el.__F.key === key) return el.__F;
  const big = new Float32Array(w * h), rise = new Float32Array(w * h), fine = new Float32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = i * STEP + seed * 97, y = j * STEP + seed * 31, k = j * w + i;   // (CSS px: the same blotch size everywhere)
    big[k] = even(vn(x / 30, y / 30) + 0.3 * vn(x / 13 + 5, y / 13 + 2)) * 0.5 - 0.12;
    rise[k] = 0.35 + 0.2 * even(vn(x / 34 + 6.4, y / 34 + 6.4));
    fine[k] = even(vn(x / 7 + 2.7, y / 7 + 2.7) + 0.4 * vn(x / 15 + 9.1, y / 15 + 9.1));   // (a little coarser than the hero's: the mask is drawn at 1/STEP)
  }
  return (el.__F = { key, big, rise, fine });
}
export function reveal(el, dir = 1, done = () => {}, dur = D) {   // dir 1: in; -1: out (backwards, faster)
  if (el.__rv) el.__rv.stop();
  if (el.__relief) {                                       // a carved object: the same blotches in its own shader
    let raf = 0; const t0 = performance.now();
    const stop = () => { cancelAnimationFrame(raf); el.__rv = null; };
    el.__rv = { stop };
    const step = (now) => {
      const k = Math.min((now - t0) / 1000 / dur, 1);
      el.__relief.appear(dir > 0 ? k : 1 - k);
      if (k >= 1) { stop(); el.__shown = dir > 0; done(); return; }
      raf = requestAnimationFrame(step);
    };
    el.__relief.appear(dir > 0 ? 0 : 1); raf = requestAnimationFrame(step);
    return;
  }
  const bw = el.offsetWidth, bh = el.offsetHeight, w = Math.max(1, Math.ceil(bw / STEP)), h = Math.max(1, Math.ceil(bh / STEP));
  const F = fields(el, w, h, dir > 0 ? 1 : 2);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d', MASK2D), img = g.createImageData(w, h);
  const paint = (u) => {
    const u2 = 1.6 * u + 0.15;
    for (let k = 0, n = w * h; k < n; k++) img.data[k * 4 + 3] = Math.round(ss(F.big[k], F.big[k] + F.rise[k], u) * ss(F.fine[k] - 0.3, F.fine[k] + 0.3, u2) * 255);
    g.putImageData(img, 0, 0); setMask(el, `url(${cv.toDataURL()})`, w * STEP, h * STEP);
  };
  let raf = 0; const t0 = performance.now();
  const stop = () => { cancelAnimationFrame(raf); el.__rv = null; };
  el.__rv = { stop };
  const step = (now) => {
    const k = Math.min((now - t0) / 1000 / dur, 1), u = dir > 0 ? k : 1 - k;
    if (k >= 1) { stop(); setMask(el, dir > 0 ? '' : HIDE); el.__shown = dir > 0; done(); return; }
    paint(u); raf = requestAnimationFrame(step);
  };
  paint(dir > 0 ? 0 : 1); raf = requestAnimationFrame(step);
}


const ROW_OUT = 0.8;                                       // s: a row going out (as "← Home" takes the blocks out); in: D
export function rowTo(row, dir, dur = D) {                                 // dir 1: in, -1: out
  if (row.__rv && row.__rv.dir === dir) return;
  let u = row.__rv && row.__rv.dir ? row.__u : (row.__shown ? 1 : 0);
  if (row.__rv) row.__rv.stop();
  if (dir > 0 ? u >= 1 : u <= 0) return;
  const w = Math.max(1, Math.ceil(row.offsetWidth / STEP)), h = Math.max(1, Math.ceil(row.offsetHeight / STEP));
  const F = fields(row, w, h, 1);                          // (the same blotches both ways: out is in, backwards)
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d', MASK2D), img = g.createImageData(w, h);
  const paint = (u) => {
    const u2 = 1.6 * u + 0.15;
    for (let k = 0, n = w * h; k < n; k++) img.data[k * 4 + 3] = Math.round(ss(F.big[k], F.big[k] + F.rise[k], u) * ss(F.fine[k] - 0.3, F.fine[k] + 0.3, u2) * 255);
    g.putImageData(img, 0, 0); setMask(row, `url(${cv.toDataURL()})`, w * STEP, h * STEP);
  };
  const rate = dir > 0 ? 1 / dur : 1 / ROW_OUT;
  let raf = 0, last = performance.now();
  const stop = () => { cancelAnimationFrame(raf); row.__rv = null; };
  row.__rv = { stop, dir }; row.__u = u; row.__shown = false;
  const step = (now) => {
    u = Math.min(Math.max(u + dir * rate * (now - last) / 1000, 0), 1); last = now; row.__u = u;
    if (dir > 0 ? u >= 1 : u <= 0) { stop(); setMask(row, dir > 0 ? '' : HIDE); row.__shown = dir > 0; return; }
    paint(u); raf = requestAnimationFrame(step);
  };
  paint(u); raf = requestAnimationFrame(step);
}
// one point's blotch (CSS px): its start, its rise and its fragments' threshold; and its ink at u (0..1), as reveal()
export function blotchAt(x, y) {
  return [even(vn(x / 30, y / 30) + 0.3 * vn(x / 13 + 5, y / 13 + 2)) * 0.5 - 0.12, 0.35 + 0.2 * even(vn(x / 34 + 6.4, y / 34 + 6.4)),
    even(vn(x / 7 + 2.7, y / 7 + 2.7) + 0.4 * vn(x / 15 + 9.1, y / 15 + 9.1))];
}
export const blotchInk = (big, rise, fine, u) => ss(big, big + rise, u) * ss(fine - 0.3, fine + 0.3, 1.6 * u + 0.15);
export const hide = (el) => { if (el.__rv) el.__rv.stop(); el.__shown = false; setMask(el, HIDE); };
export const show = (el) => { if (el.__rv) el.__rv.stop(); el.__shown = true; setMask(el, ''); };
const RM = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
// watch: the blocks come in as a fifth of them is in the window; with reverse, they go out again (backwards) once the
// page is scrolled back up so far that they are below the window. Returns { stop }.
export function watch(els, { reverse = true, threshold = 0.2 } = {}) {
  els = [...els].filter(Boolean);
  if (RM() || !('IntersectionObserver' in window)) { for (const el of els) show(el); return { stop() {} }; }
  for (const el of els) hide(el);
  const io = new IntersectionObserver((es) => {
    for (const e of es) {
      // (Dec 4, fahmi "some bug text appear", phones) one coming back in from the window's top (skipped by a flick on
      // the way down, so still hidden): there at once, not drawn in under the bar
      if (e.isIntersecting && e.boundingClientRect.top < 0 && !e.target.__shown && window.innerWidth < 700) show(e.target);
      else if (e.isIntersecting) rowTo(e.target, 1);
      else if (reverse && e.boundingClientRect.top > 0 && (e.target.__shown || e.target.__rv)) rowTo(e.target, -1);   // (below the window: scrolled back up)
    }
  }, { threshold });
  for (const el of els) io.observe(el);
  return { stop() { io.disconnect(); } };
}
