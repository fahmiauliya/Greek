// The About page's wall (fahmi, Dec 1): his Figma design "About wall pattern v2 - long" (Portfolio v1.0, 686:5002) behind
// the whole page, as a Greek wall: the soft honed stone of the Home wall over the page's colour, and olive stems, loops,
// branches, trees and columns cut a little way into it, drawn as vector shapes by the browser (about-wall-pattern.js,
// the generator that built the Figma frame).
// ONE wall behind the whole page (#a-page), under all three sections (so blend()'s fading of Experience never cuts it).
// Everything is see-through over the page's CSS colour, so the colour and its light-to-dark blend (about.js blend()) are
// unchanged. A light set and a dark set: the light leaves as the page darkens (gone by 45%), the dark comes in once it is
// dark (from 55%), so the grey middle of the blend is plain. It is drawn while the page loads, so it is there the moment
// the page appears (fahmi, Dec 1: "it must show in the same time"): its shapes are worked out in a worker
// (about-wall-worker.js), so the page's own thread stays free, and about.js waits for it (wallReady()) just before the
// page comes in. Under 768 px wide (Dec 3, fahmi: the phone wall "missed the texture") the carving too, but worked out
// only once the page has come in and the plaque has risen, then faded in, so a phone's first load stays as light.
// (Dec 3 10:11, fahmi: "the background feels walking") on phones the Skills' coin and text stand still on a sticky
// stage while the page scrolls under them, so a dark carving drawn on the page walked past behind them. There the dark
// tone (its stone and its carving) lives on the stage itself (about.js .a-stage), drawn for one screen (the Figma
// frame's third section), and stands still with the coin; its top and bottom edges soft, as the stage comes and goes.
// /about?bg=off: the page exactly as without it.
const BG_OFF = new URLSearchParams(location.search).get('bg') === 'off';
const SECTIONS = ['.a-about', '.a-exp', '.a-skills'];
const LIGHT = 236, DARK = 16;                                // (#ECEBE9, #101010: about.js WALL and NIGHT, red channel)
// the stone (tools/make_about_wall_stone.py): one 384 px tile per tone, drawn twice at two sizes and offsets with no
// common period (the two add up to the Home wall's softness), so nothing repeats on a grid
const STONE = { l: '/about/wall-stone.webp', d: '/about/wall-stone-dark.webp' };
const WIDE = 768;                                            // px: from here up the pattern is drawn
// (Dec 2, speed) its code comes only where it is drawn: phones never load it. matchMedia, not innerWidth: before the page's
// styles are in, a phone's innerWidth is as wide as the page's widest picture
const isWide = () => window.matchMedia(`(min-width: ${WIDE}px)`).matches;
let patternAsked = null;
const pattern = () => patternAsked || (patternAsked = import('./about-wall-pattern.js'));
const smooth = (a, b, x) => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t); };
const READY_MAX = 600;                                       // ms: the longest the page waits for the wall (usually 0)
let check = null;                                            // (set by mount(): is the wall for the page as it is now in?)
let phoneGo = false, drawNow = null;                         // (phones: the carving asked for after the arrival; mount()'s draw)
const waiting = [];

// about.js asks this just before the page appears (its font and plaque are in, so the page has its final size): resolved
// once the wall drawn for the page as it is now is in, at once if it already is, at most READY_MAX ms later
export function wallReady() {
  if (!check || check()) return Promise.resolve();
  return new Promise((r) => { waiting.push(r); setTimeout(r, READY_MAX); });
}

// about.js, as the plaque starts to rise (fahmi, Dec 2: "the background not come smooth thats jumping"): the stone and the
// carvings fade in over FADE ms, the whole wall as one (its tones keep their own opacity). Not with reduced motion
const FADE = 400;
let inAt = 0, wallEl = null;
const fadeIn = (el) => { if (el && el.animate) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: FADE, easing: 'ease-out' }); };
export function wallIn() {
  inAt = performance.now(); fadeIn(wallEl);
  if (!phoneGo && !isWide()) { phoneGo = true; setTimeout(() => { if (drawNow) drawNow(); }, 900); }   // (phones: after the plaque's rise)
}

function mount() {
  const page = document.getElementById('a-page'); if (!page) return;
  const secs = SECTIONS.map((s) => page.querySelector(s)); if (secs.some((s) => !s)) return;
  const style = document.createElement('style');
  style.textContent = `
  #a-page.aw-on { position: relative; isolation: isolate; }
  #a-page.aw-on > .a-about { background: transparent; }   /* (the same colour as the page's own: the wall shows through) */
  .a-wall { position: absolute; inset: 0; z-index: -1; overflow: hidden; pointer-events: none; user-select: none; will-change: opacity; }   /* (its own layer before, during and after its fade: no redraw of the carvings as it ends) */
  .a-wall > i { position: absolute; inset: 0; will-change: opacity; }
  .a-wall > i > b { position: absolute; inset: 0; background-repeat: repeat; background-size: 193px 193px, 229px 229px; background-position: 0 0, 61px 97px; }
  .a-wall > i > svg { position: absolute; left: 0; top: 0; display: block; }
  .a-stage > .aw-stage { position: absolute; inset: 0; z-index: -1; pointer-events: none; will-change: opacity;
    -webkit-mask-image: linear-gradient(transparent, #000 12%, #000 88%, transparent); mask-image: linear-gradient(transparent, #000 12%, #000 88%, transparent); }
  .a-stage > .aw-stage > b { position: absolute; inset: 0; background-repeat: repeat; background-size: 193px 193px, 229px 229px; background-position: 0 0, 61px 97px; }
  .a-stage > .aw-stage > svg { position: absolute; left: 0; top: 0; width: 100%; height: 100%; display: block; }`;
  document.head.appendChild(style);
  const wall = document.createElement('div'); wall.className = 'a-wall'; wall.setAttribute('aria-hidden', 'true');
  const tones = ['l', 'd'].map((t) => {
    const i = document.createElement('i'), b = document.createElement('b');
    b.style.backgroundImage = `url(${STONE[t]}), url(${STONE[t]})`; i.appendChild(b); wall.appendChild(i); return i;
  });
  page.classList.add('aw-on'); page.prepend(wall); wallEl = wall;

  // the pattern: drawn for this page's width and its sections' real heights, again when they change. The shapes come
  // from the worker (or, where a worker can't run, are worked out here); both tones share them and the wear
  let want = '', drawn = '', worker = null, timer = 0, wantS = '', drawnS = '';
  const staged = () => tones[1].classList.contains('aw-stage');   // (phones: the dark tone is on the Skills' stage)
  const put = (key, geo, P) => {
    if (key === wantS) {                                     // (phones: the stage's dark, one screen)
      const i = tones[1], late = inAt && !drawnS, old = i.querySelector('svg'); drawnS = key;
      if (old) old.remove();
      if (geo) { const svg = P.wallSvgFrom(geo, 'dark', P.wearUrl(geo)); svg.setAttribute('preserveAspectRatio', 'xMidYMid slice'); i.appendChild(svg); if (late) fadeIn(svg); }
      return;
    }
    if (key !== want) return;                                // (a newer size was asked for meanwhile)
    const late = inAt && (!drawn || drawn === 'narrow');     // (a slow line, or a phone: the page is already there, so the carvings fade in themselves)
    drawn = key;
    const wear = geo && P.wearUrl(geo);
    tones.forEach((i, n) => {
      if (n && staged()) return;                             // (phones: the stage's own, above)
      const old = i.querySelector('svg'); if (old) old.remove();
      if (geo) { const svg = P.wallSvgFrom(geo, n ? 'dark' : 'light', wear); i.appendChild(svg); if (late) fadeIn(svg); }
    });
    waiting.splice(0).forEach((r) => r());
  };
  const work = (key, width, tops) => {
    const code = pattern();                                  // (asked for with the worker, not after it)
    if (worker === null) {
      try {
        worker = new Worker(new URL('./about-wall-worker.js', import.meta.url), { type: 'module' });
        worker.onmessage = (e) => pattern().then((P) => put(e.data.key, e.data.geo, P));
        worker.onerror = () => { worker = false; want = ''; draw(); };
      } catch (e) { worker = false; }
    }
    if (worker) worker.postMessage({ key, width, tops }); else code.then((P) => put(key, P.wallGeo(width, tops), P));
  };
  // (phones) the dark tone onto the Skills' stage, drawn for the stage's size: the frame's third section on its one
  // screen (the first two above it, out of sight); back onto the page's wall if the window turns wide
  const stageDraw = () => {
    const st = page.querySelector('.a-stage'), i = tones[1];
    if (isWide() || !phoneGo || !st) {
      if (staged()) { i.classList.remove('aw-stage'); const old = i.querySelector('svg'); if (old) old.remove(); wall.appendChild(i); wantS = drawnS = ''; }
      return;
    }
    if (!staged()) { const old = i.querySelector('svg'); if (old) old.remove(); i.classList.add('aw-stage'); st.style.zIndex = '0'; st.prepend(i); }
    const w = st.clientWidth, h = st.offsetHeight, key = `S:${w}:${h}`;
    if (!w || !h || key === wantS) return; wantS = key;
    work(key, w, [-2 * h, -h, 0, h]);
  };
  const draw = () => {
    stageDraw();
    const width = page.clientWidth, tops = [...secs.map((s) => s.offsetTop), page.offsetHeight];
    const key = !isWide() && !phoneGo ? 'narrow' : `${width}:${tops}`;
    if (key === want) return; want = key;
    if (key === 'narrow') put(key, null); else work(key, width, tops);
  };
  check = () => { draw(); return drawn === want; };
  drawNow = draw;
  const redraw = () => { clearTimeout(timer); timer = setTimeout(draw, 200); };
  if (window.ResizeObserver) new ResizeObserver(redraw).observe(page); else window.addEventListener('resize', redraw);

  // how dark the page is now (about.js blend() sets the root's background colour): the light set out, the dark set in.
  // Each set is made for its own wall: over a wall in between its lights (or its darks) would weigh more, so it is
  // thinned by as much
  const root = document.documentElement;
  const follow = () => {
    const m = /(\d+)/.exec(root.style.backgroundColor || ''); const r = m ? +m[1] : LIGHT;
    const d = Math.min(Math.max((LIGHT - r) / (LIGHT - DARK), 0), 1);
    const set = [(1 - smooth(0.05, 0.45, d)) * (255 - LIGHT) / (255 - Math.min(r, LIGHT)), smooth(0.55, 0.95, d) * DARK / Math.max(r, DARK)];
    tones.forEach((i, n) => { i.style.opacity = set[n].toFixed(3); i.style.visibility = set[n] > 0 ? '' : 'hidden'; });
  };
  follow(); new MutationObserver(follow).observe(root, { attributes: true, attributeFilter: ['style'] });

  // asked for now, while the page is still hidden (the stone pictures are small and come with it), and again once the
  // fonts are in (only if they changed the page's size; about.js's wallReady() checks it once more)
  draw();
  if (document.fonts) document.fonts.ready.then(draw);
}

if (!BG_OFF) {
  // at once (a module runs after the page is parsed, so the sections are there)
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true }); else mount();
}
