// npm test: the browser checks for the hero pages, headless (no window opens).
//   - the shaders scroll8 / reveal5 load equal scroll7's inlined code
//   - scroll8 renders pixel-identical to scroll7, reveal5 to reveal4, B2 rest mode to B2
//     (and scroll9 to scroll8 before its burn zoom, and after scrolling back):
//     intro frames 0/12/24/47, rest with the cursor away, the cursor resting on a carving, the scroll burn
//   - scroll8 and B2 rest mode stop drawing once the hover has settled
//   - the home page's intro text: drawn 1:1 on the wall at rest, its HTML in the same place (ghost), links,
//     Copy Email, inert once burned, no drawing at rest
//   - the cursor current on the intro text (seen through water): a sweep bends and blurs it, it is off again within 2.5 s with the screen back
//     to the rest pixels exactly, and it never starts under reduced motion or without a hovering mouse
//   - the home page survives a missing map, a missing or hanging intro frame and no WebGL (the text shown as HTML)
//   - the sound: the room loop starts at the reveal where audio may start (no appear, burn or open sound), silent
//     and harmless when the browser blocks it, none with ?nointro
// Uses the installed Google Chrome (CHROME=/path/to/chrome to change it) with SwiftShader, and playwright-core.
// TEST_SIZE=2560x1306 npm test checks at another window size (default 1280x720). Takes a few minutes.
// TEST_ONLY=shaders,urls,intro,scroll,text,current,reveal,b2,sound,fail runs only those groups.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createServer } from 'vite';
import { chromium } from 'playwright-core';
import { LINE } from '../src/sections/intro-text.js';   // the intro text's line pitch (CSS px)

const ROOT = resolve(import.meta.dirname, '..');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const [W, H] = (process.env.TEST_SIZE || '1280x720').split('x').map(Number);
const T_END = 2.605;
const ONLY = (process.env.TEST_ONLY || '').split(',').filter(Boolean);   // e.g. TEST_ONLY=b2,fail
const want = (k) => !ONLY.length || ONLY.includes(k);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
function check(name, ok, detail = '') {
  results.push({ name, ok }); console.log((ok ? 'ok   ' : 'FAIL ') + name + (detail ? '  ' + detail : ''));
}

// ---------------------------------------------------------------- 1. shaders
if (want('shaders')) {
  const s7 = readFileSync(resolve(ROOT, 'archive/src/hero-v7-scroll7.js'), 'utf8');
  const segs = [...s7.matchAll(/(VERT = |fragmentShader: )`([\s\S]*?)`/g)].map((m) => m[2]);
  const r = (f) => readFileSync(resolve(ROOT, f), 'utf8');
  const comp = r('src/core/glsl/composite.frag.glsl').replace('// @burn7\n', r('src/core/glsl/burn7-noise.glsl') + r('src/core/glsl/burn7.glsl'));
  check('vertex shader = scroll7', segs[0] === r('src/core/glsl/hero.vert.glsl'));
  check('trail shader = scroll7', segs[1] === r('src/core/glsl/trail.frag.glsl'));
  check('burn composite shader = scroll7', segs[3] === comp);
  const strip = (x) => x.replace(/\/\/[^\n]*/g, '').replace(/\s+/g, ' ');
  const stone = strip(segs[2]).replace(/ uniform float burnP, hoverOn, burnTime, carveLight;/, ' uniform float hoverOn;')
    .replace(/ float sstep\(.*?(?= varying vec2 vUv;)/, '');
  check('stone shader = scroll7 (minus the unused leftovers)', stone === strip(r('src/core/glsl/stone.frag.glsl')));
}

// ---------------------------------------------------------------- servers and browser
const hero = await createServer({ root: ROOT, logLevel: 'silent', server: { port: 5210, strictPort: true } });
await hero.listen();
const b2 = await createServer({ root: resolve(ROOT, 'archive/b2-pot'), configFile: resolve(ROOT, 'archive/b2-pot/vite.config.js'),
  cacheDir: resolve(ROOT, 'node_modules/.vite-b2'), logLevel: 'silent', server: { port: 5211, strictPort: true } });
await b2.listen();
const HERO = 'http://localhost:5210/', B2 = 'http://localhost:5211/';
const ARGS = ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--disk-cache-size=1'];
const launch = (extra = []) => chromium.launch({ executablePath: CHROME, headless: true, args: [...ARGS, ...extra] });
const browser = await launch();
const ctx = await browser.newContext({ viewport: { width: W, height: H } });
ctx.setDefaultTimeout(600000);
await ctx.addInitScript(() => {            // a clock the test can stop (?freeze), for the intro frames
  const real = performance.now.bind(performance); let fake = location.search.includes('freeze') ? 1e6 : null;
  performance.now = () => (fake === null ? real() : fake);
  window.__setNow = (ms) => { fake = ms; };
  // the sound icon comes in once the text is in, so it is kept out of the pixel comparisons (its own checks: the sound group)
  addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = '#snd { visibility: hidden !important; }'; document.head.appendChild(s); });
});
const cmpPage = await ctx.newPage();
function diff(a, b) {                       // max and mean channel difference of two screenshots
  return cmpPage.evaluate(async ([a, b]) => {
    const load = (s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/png;base64,' + s; });
    const [ia, ib] = await Promise.all([load(a), load(b)]);
    const c = document.createElement('canvas'); c.width = ia.width; c.height = ia.height; const g = c.getContext('2d');
    g.drawImage(ia, 0, 0); const da = g.getImageData(0, 0, c.width, c.height).data;
    g.drawImage(ib, 0, 0); const db = g.getImageData(0, 0, c.width, c.height).data;
    let max = 0, sum = 0;
    for (let i = 0; i < da.length; i += 4) for (let k = 0; k < 3; k++) { const d = Math.abs(da[i + k] - db[i + k]); if (d > max) max = d; sum += d; }
    return { max, mean: +(sum / (da.length * 0.75)).toFixed(4) };
  }, [a.toString('base64'), b.toString('base64')]);
}
const same = (name, d) => check(name, d.max === 0, 'max ' + d.max + ' mean ' + d.mean);

// stepped clock (?manual): tick in batches and wait for the GPU so screenshots see the last frame
async function tick(p, hook, dt, n) {
  for (let j = 0; j < n; j += 10) {
    await p.evaluate(([hook, dt, m]) => { for (let i = 0; i < m; i++) window[hook].tick(dt);
      const c = (document.querySelector('body > canvas') || document.querySelector('canvas')); (c.getContext('webgl2') || c.getContext('webgl')).finish(); }, [hook, dt, Math.min(10, n - j)]);
  }
}
async function openManual(url, hook, noText = true) {
  const p = await ctx.newPage();
  if (noText) await p.addInitScript(() => { window.__noText = true; });   // the wall alone (the archived pages have no text)
  const log = []; p.on('pageerror', (e) => log.push(String(e))); p.on('requestfailed', (r) => log.push('failed ' + r.url()));
  await p.goto(url);
  await p.waitForFunction((h) => window[h] && window[h].ready, hook, { polling: 500, timeout: 120000 })
    .catch((e) => { throw new Error(url + ' never got ready: ' + log.join(' | ')); });
  await p.evaluate(() => { window.__burnTimeOverride = 5.0; });
  return p;
}
// a stepped visit: rest with the cursor away, then the cursor resting on a carving for 2 s
async function hoverStates(url, hook, at) {
  const p = await openManual(url, hook), out = {};
  await tick(p, hook, 0.016, 10); out.rest = await p.screenshot({ timeout: 120000 });   // (a timeout: a stalled GPU never hangs the run)
  const [x, y] = [at[0] * W, at[1] * H];
  await p.mouse.move(x - 0.035 * W, y);
  for (let i = 1; i <= 10; i++) { await p.mouse.move(x - 0.035 * W + i * 0.0035 * W, y); await tick(p, hook, 0.016, 2); }
  await tick(p, hook, 0.016, 125); out.hover = await p.screenshot({ timeout: 120000 });
  out.page = p;
  return out;
}

// ---------------------------------------------------------------- clean URLs (as on Vercel)
if (want('urls')) for (const u of ['', 'hero-v7-scroll11', 'hero-v7-scroll11.html', 'hero-v7-scroll13', 'about', 'archive/hero-v7-scroll7.html', 'hero-v7-reveal2/normal.png']) {
  const r = await fetch(HERO + u); const t = r.headers.get('content-type') || '';
  check('dev server serves /' + u, r.ok && (u.endsWith('.png') ? t.includes('image') : (await r.text()).includes('<script')), r.status + ' ' + t);
}

// ---------------------------------------------------------------- 2. intro frames (stopped clock)
async function introShots(url) {
  const p = await ctx.newPage();
  await p.goto(url + '?freeze'); await p.waitForLoadState('networkidle'); await sleep(3000);
  const shots = {};
  for (const x of [0, 12, 24, 47]) {
    const t = x === 47 ? T_END - 0.0005 : (x / 47) * T_END;
    await p.evaluate((ms) => window.__setNow(ms), (1000.3 + t) * 1000);
    await sleep(x === 0 ? 1000 : 4000);
    shots[x] = await p.screenshot();
  }
  await p.close();
  return shots;
}
if (want('intro')) for (const [a, b] of [['archive/hero-v7-scroll7.html', 'archive/hero-v7-scroll8.html'], ['archive/hero-v7-reveal4.html', 'archive/hero-v7-reveal5.html']]) {
  const A = await introShots(HERO + a), B = await introShots(HERO + b);
  for (const x of [0, 12, 24, 47]) same(`${b} intro frame ${x} = ${a}`, await diff(A[x], B[x]));
}

// ---------------------------------------------------------------- 3. hover, rest, burn (stepped clock)
const BUST = [389 / 2560, 457 / 1306];       // the Muse bust (left)
if (want('scroll')) {
  const A = await hoverStates(HERO + 'archive/hero-v7-scroll7.html?manual', '__hero', BUST);
  const B = await hoverStates(HERO + 'archive/hero-v7-scroll8.html?manual', '__hero', BUST);
  same('scroll8 rest = scroll7', await diff(A.rest, B.rest));
  same('scroll8 cursor on the bust (2 s) = scroll7', await diff(A.hover, B.hover));
  check('the hover shows metal', (await diff(B.rest, B.hover)).max > 20);
  // no drawing at rest: once the trail has faded the stone is not drawn again
  const s0 = await B.page.evaluate(() => window.__hero.stats.hero); await tick(B.page, '__hero', 0.05, 400);
  const s1 = await B.page.evaluate(() => window.__hero.stats.hero); await tick(B.page, '__hero', 0.05, 100);
  const s2 = await B.page.evaluate(() => window.__hero.stats.hero);
  check('scroll8 stops drawing once the hover has settled', s2 === s1, `draws ${s1 - s0} while fading, ${s2 - s1} after`);
  await A.page.close(); await B.page.close();

  const burnShots = async (url) => {
    const p = await openManual(url, '__hero'), out = {};
    await tick(p, '__hero', 0.016, 5);
    for (const [k, v] of [['0.3', 0.3], ['0.6', 0.6], ['1.0', 1.0], ['back to 0', 0]]) {
      await p.evaluate((v) => { window.__burnTarget = v; }, v); await tick(p, '__hero', 0.05, 40); out[k] = await p.screenshot();
    }
    out.wall = await p.evaluate(() => window.__wallRGB); await p.close(); return out;
  };
  const C = await burnShots(HERO + 'archive/hero-v7-scroll7.html?manual'), D = await burnShots(HERO + 'archive/hero-v7-scroll8.html?manual');
  for (const k of ['0.3', '0.6', '1.0', 'back to 0']) same(`scroll8 burn p=${k} = scroll7`, await diff(C[k], D[k]));
  check('scroll8 section colour = scroll7', JSON.stringify(C.wall) === JSON.stringify(D.wall), JSON.stringify(D.wall));
  // scroll9 (the wall shrinks with the burn): the same as scroll8 before the burn, and back again after it
  const E9 = await openManual(HERO + '?manual', '__hero');
  await tick(E9, '__hero', 0.016, 5); const start9 = await E9.screenshot();
  for (const v of [0.3, 0.6, 1.0, 0]) { await E9.evaluate((v) => { window.__burnTarget = v; }, v); await tick(E9, '__hero', 0.05, 40); }
  const back9 = await E9.screenshot(); await E9.close();
  same('home (scroll9) before the burn = scroll8', await diff(D['back to 0'], start9));
  same('home (scroll9) after scrolling down and back = its start', await diff(start9, back9));
}
// ---------------------------------------------------------------- 3b. the intro text on the home page
if (want('text')) {
  const p = await openManual(HERO + '?manual', '__hero', false);
  await p.waitForFunction(() => window.__hero.introText.ready, null, { polling: 200, timeout: 60000 });
  await tick(p, '__hero', 0.016, 5);
  const withText = await p.screenshot();
  await p.evaluate(() => { window.__noText = true; }); await tick(p, '__hero', 0.016, 1);
  const wall = await p.screenshot();
  await p.evaluate(() => { window.__noText = false; }); await tick(p, '__hero', 0.016, 1);
  check('the text is on the wall', (await diff(wall, withText)).max > 60);
  // 1:1 at rest: the screen = the stone with the text canvas laid on it, pixel for pixel
  const info = await p.evaluate(() => { const t = window.__hero.introText; return { box: { ...t.box }, url: t.canvas.toDataURL(), w: t.canvas.width }; });
  const err = await cmpPage.evaluate(async ([a, b, info]) => {
    const load = (s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = s; });
    const [ia, ib, it] = await Promise.all([load('data:image/png;base64,' + a), load('data:image/png;base64,' + b), load(info.url)]);
    const k = it.width / info.box.w, x0 = Math.round(info.box.x * k), y0 = Math.round(info.box.y * k);
    const px = (img, x, y) => { const c = document.createElement('canvas'); c.width = it.width; c.height = it.height; const g = c.getContext('2d'); g.drawImage(img, -x, -y); return g.getImageData(0, 0, c.width, c.height).data; };
    const S = px(ia, x0, y0), T = px(ib, x0, y0), C = px(it, 0, 0);
    let max = 0;
    for (let i = 0; i < C.length; i += 4) for (let c = 0; c < 3; c++) {
      const a = C[i + 3] / 255, want = S[i + c] * (1 - a) + C[i + c] * a;
      max = Math.max(max, Math.abs(want - T[i + c]));
    }
    return max;
  }, [wall.toString('base64'), withText.toString('base64'), info]);
  check('the text is drawn 1:1 at rest (screen = stone + text canvas)', err <= 2, 'max ' + err.toFixed(2));
  // the reveal after the intro (test hook: a moment of it; composite9 inkUp: soft blotches at random places, no
  // direction): nothing at its start, all of it as drawn at its end; mid-way the ink is partly there on every part of
  // the block at once (0.7 s: its top lines and its bottom lines both part-way: no centre-out, no line order)
  const rv = async (t) => { await p.evaluate((t) => { window.__textReveal = t; }, t); await tick(p, '__hero', 0.016, 1); return p.screenshot(); };
  const r0 = await rv(0), rEnd = await rv(2.05);
  const tb = await p.evaluate(() => { const b = window.__hero.introText.box; return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.w), h: Math.round(b.h) }; });
  const band = (f0, f1) => ({ x: tb.x, y: Math.round(tb.y + f0 * tb.h), width: tb.w, height: Math.round((f1 - f0) * tb.h) });
  const shots = async (t) => { await p.evaluate((t) => { window.__textReveal = t; }, t); await tick(p, '__hero', 0.016, 1);
    return [await p.screenshot({ clip: band(0.05, 0.4) }), await p.screenshot({ clip: band(0.6, 0.95) })]; };
  const [w0, w1] = await shots(0), [m0, m1] = await shots(0.7), [e0, e1] = await shots(2.05);
  await p.evaluate(() => { delete window.__textReveal; }); await tick(p, '__hero', 0.016, 1);
  same('text reveal: nothing at its start (= the wall)', await diff(wall, r0));
  // (max 1: at the 12 px text the reveal's final frame rounds 1/255 off the drawn text on a few pixels; mean stays 0)
  { const d = await diff(withText, rEnd); check('text reveal: at its end = the text as drawn', d.max <= 1 && d.mean === 0, 'max ' + d.max + ' mean ' + d.mean); }
  const part = async (w, m, e) => (await diff(w, m)).max > 60 && (await diff(m, e)).max > 60;   // (some ink in, some still to come)
  check('text reveal: mid-way the ink is part-way on the top and the bottom lines at once', await part(w0, m0, e0) && await part(w1, m1, e1));
  // the HTML: invisible, in the same place, the links and Let's Talk
  const dom = await p.evaluate(() => {
    const L = document.getElementById('intro-layer'), b = window.__hero.introText.box, r = document.getElementById('intro').getBoundingClientRect();
    const a = [...L.querySelectorAll('.i-links > *')].map((e) => [e.tagName, e.getAttribute('aria-label'), e.getAttribute('href'), e.getAttribute('target')]);
    const sr = (e) => e ? [e.textContent.trim().length > 0, e.getBoundingClientRect().width <= 1 && e.getBoundingClientRect().height <= 1] : [false, false];
    return { ghost: L.classList.contains('ghost'), colour: getComputedStyle(L.querySelector('.i-p2')).color, dx: r.left - (b.x + 16), dy: r.top - (b.y + 16),
      name: sr(L.querySelector('h1.i-name')), role: sr(L.querySelector('.i-role')), a };
  });
  check('the HTML is a ghost over the drawn text', dom.ghost && dom.colour === 'rgba(0, 0, 0, 0)' && dom.dx === 0 && dom.dy === 0, JSON.stringify([dom.colour, dom.dx, dom.dy]));
  // (fahmi, Nov 25: the name and role are off the wall, the block starts at the divider; they stay in the HTML for screen readers)
  check('name and role stay in the HTML, visually hidden (1 px clip)', dom.name.every(Boolean) && dom.role.every(Boolean), JSON.stringify([dom.name, dom.role]));
  check('links: GitHub and Dribbble open in a new tab, the empty ones are not links',
    JSON.stringify(dom.a) === JSON.stringify([['A', 'GitHub', 'https://github.com/fahmiauliya', '_blank'], ['A', 'LinkedIn', 'https://www.linkedin.com/in/fahmiauliya/', '_blank'], ['A', 'Threads', 'https://www.threads.com/@fahmiauliyaa', '_blank'], ['A', 'Dribbble', 'https://dribbble.com/FahmiAuliya', '_blank']]), JSON.stringify(dom.a));
  // no drawing at rest once the text is in
  const c0 = await p.evaluate(() => window.__hero.stats.comp); await tick(p, '__hero', 0.05, 40);
  const c1 = await p.evaluate(() => window.__hero.stats.comp);
  check('no drawing at rest with the text', c1 === c0, `${c1 - c0} draws`);
  // Let's Talk (fahmi, Nov 25): the tablet is a link to his Telegram, in a new tab
  const talk = await p.evaluate(() => { const a = document.querySelector('#intro .i-copy'); return [a.tagName, a.getAttribute('href'), a.target, a.querySelector('.i-label').textContent]; });
  check('Let’s Talk opens Telegram in a new tab', JSON.stringify(talk) === JSON.stringify(['A', 'https://t.me/fahmiauliya', '_blank', 'Let’s Talk']), JSON.stringify(talk));
  // the burn: every piece inert once the holes have passed it (p 0.95: the six-point burn has covered the text), all back on scrolling back
  const inert = () => p.evaluate(() => [...document.querySelectorAll('#intro [inert]')].length);
  const cards = () => p.evaluate(() => (document.getElementById('room-track').classList.contains('rm-on') ? 'flex' : 'none'));   // (the room: shown with the burn)
  const cRest = await cards();
  await p.evaluate(() => { window.__burnTarget = 0.95; }); await tick(p, '__hero', 0.05, 40); const n6 = await inert(), k6 = await cards();
  await p.evaluate(() => { window.__burnTarget = 0; }); await tick(p, '__hero', 0.05, 40); const n0 = await inert(), k0 = await cards();
  check('the cards show only behind the burn', cRest === 'none' && k6 === 'flex' && k0 === 'none', [cRest, k6, k0].join(' / '));
  const back = await p.screenshot();
  // (11 pieces: the name, role, two paragraphs, the About link over "Fahmi auliya", Let's Talk, the email line (Nov 29) and the four icons)
  check('the text goes inert as it burns, and comes back', n6 === 11 && n0 === 0, `${n6} inert at p=0.95, ${n0} back at 0`);
  same('the text after scrolling down and back = its start', await diff(withText, back));
  await p.close();
  // a real load (live clock, intro): the cards never show before the burn, the maps wait for intro frame 0
  const q = await ctx.newPage();
  await q.addInitScript(() => {
    window.__cardsSeen = false; window.__order = []; window.__lcp = [];
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp.push(e.element ? (e.element.parentElement || {}).id + '>' + e.element.tagName : '?'); }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__order.push([e.name.split('/').pop(), e.startTime]); }).observe({ type: 'resource', buffered: true });
    const poll = () => { const n = document.getElementById('room-track'); if (n && n.classList.contains('rm-on')) window.__cardsSeen = true;
      if (!(window.__hero && window.__hero.ready && !window.__hero.introRunning())) requestAnimationFrame(poll); else window.__introOver = true; };
    requestAnimationFrame(poll);
  });
  await q.goto(HERO);
  await q.waitForFunction(() => window.__introOver, null, { polling: 500, timeout: 120000 });
  const load = await q.evaluate(() => ({ seen: window.__cardsSeen, order: window.__order, lcp: window.__lcp }));
  await q.close();
  check('a real load: no cards before the burn (intro and handover)', !load.seen);
  check('a real load: the LCP element is the poster image', load.lcp.length > 0 && load.lcp.at(-1) === 'hero-poster>IMG', JSON.stringify(load.lcp));
  const at = (n) => (load.order.find((r) => r[0] === n) || [n, -1])[1];
  const f00 = at('f00.jpg'), maps = ['normal.webp', 'shape.webp', 'plaster.jpg'].map(at), f01 = at('f01.jpg');
  check('a real load: maps and frames are asked for after intro frame 0', f00 >= 0 && maps.every((t) => t > f00) && f01 > f00 && Math.min(...maps) <= f01 + 50,
    JSON.stringify({ f00, maps, f01 }));
}
// ---------------------------------------------------------------- 3c. the cursor current on the intro text
if (want('current')) {
  // a fast sweep (about 200 lines/s) right to left through the second paragraph, one mouse move per 1/60 s frame
  const sweep = async (p) => {
    const box = await p.evaluate(() => ({ ...window.__hero.introText.box }));
    const y = box.y + box.h * 0.47, x0 = box.x + box.w + 40, x1 = box.x - 40, n = Math.ceil(((x0 - x1) / (200 * LINE)) * 60);
    await p.mouse.move(x0, y); await tick(p, '__hero', 1 / 60, 1);
    for (let f = 1; f <= n; f++) { await p.mouse.move(x0 + ((x1 - x0) * f) / n, y, { steps: 2 }); await tick(p, '__hero', 1 / 60, 1); }
  };
  const cur = (p) => p.evaluate(() => { const c = window.__hero.textCurrent; return { on: c.uniforms.curOn.value, alive: c.alive, steps: c.stats.steps }; });
  const p = await openManual(HERO + '?manual', '__hero', false);
  await p.waitForFunction(() => window.__hero.introText.ready, null, { polling: 200, timeout: 60000 });
  await p.mouse.move(W - 2, H - 2); await tick(p, '__hero', 0.05, 100);   // the stone's own hover settled
  // the current's field: the only place it draws (the torch around the resting cursor, in a corner, is the stone's)
  const fb = await p.evaluate(() => { const v = window.__hero.textCurrent.uniforms.curBox.value; return { x: v.x, y: v.y, w: v.z, h: v.w }; });
  const clip = { x: Math.max(0, Math.floor(fb.x)), y: Math.max(0, Math.floor(fb.y)), width: Math.ceil(fb.w), height: Math.ceil(fb.h) };
  const rest = await p.screenshot({ clip });
  await sweep(p);
  const during = await p.screenshot({ clip }), c0 = await cur(p);
  check('current: a fast sweep bends and blurs the text', c0.on === 1 && (await diff(rest, during)).max > 60, JSON.stringify(c0));
  let t = 0;
  while ((await cur(p)).on && t < 4) { await tick(p, '__hero', 1 / 60, 1); t += 1 / 60; }
  check('current: the water calms and the text is straight again within 2.5 s', t <= 2.5 && !(await cur(p)).alive, t.toFixed(3) + ' s');
  await p.mouse.move(W - 2, H - 2); await tick(p, '__hero', 0.05, 400);   // the stone's own torch and metal fade too
  same('current: back at rest = the rest pixels exactly (the text and the field around it)', await diff(rest, await p.screenshot({ clip })));
  // no splats once the burn has started; the current only dies out
  await p.evaluate(() => { window.__burnTarget = 0.3; }); await tick(p, '__hero', 0.05, 20);
  const s0 = (await cur(p)).steps; await sweep(p); const s1 = (await cur(p)).steps;
  await p.evaluate(() => { window.__burnTarget = 0; }); await tick(p, '__hero', 0.05, 40);
  check('current: none while the page is scrolled', s1 === s0, `${s1 - s0} steps`);
  await p.close();
  // reduced motion, and a phone (no hover): never on
  for (const [name, opts] of [['reduced motion', { reducedMotion: 'reduce' }], ['no hover (touch)', { hasTouch: true, isMobile: true }]]) {
    const c = await browser.newContext({ viewport: { width: W, height: H }, ...opts });
    const q = await c.newPage();
    await q.goto(HERO + '?manual');
    await q.waitForFunction(() => window.__hero && window.__hero.ready && window.__hero.introText.ready, null, { polling: 200, timeout: 120000 });
    const env = await q.evaluate(() => ({ rm: matchMedia('(prefers-reduced-motion: reduce)').matches, noHover: matchMedia('(hover: none)').matches }));
    await tick(q, '__hero', 1 / 60, 5); await sweep(q);
    const r = await cur(q);
    check('current: off with ' + name, r.on === 0 && !r.alive && r.steps === 0 && (name === 'reduced motion' ? env.rm : env.noHover), JSON.stringify({ ...r, ...env }));
    await c.close();
  }
}
if (want('reveal')) {
  const A = await hoverStates(HERO + 'archive/hero-v7-reveal4.html?manual', '__hero', BUST);
  const B = await hoverStates(HERO + 'archive/hero-v7-reveal5.html?manual', '__hero', BUST);
  same('reveal5 rest = reveal4', await diff(A.rest, B.rest));
  same('reveal5 cursor on the bust (2 s) = reveal4', await diff(A.hover, B.hover));
  await A.page.close(); await B.page.close();
}
if (want('b2')) {
  const POT = [0.5, 0.5];
  const A = await hoverStates(B2 + 'v4b2.html?manual', '__greek', POT);
  const B = await hoverStates(B2 + 'v4b2-rest.html?manual', '__greek', POT);
  same('B2 rest mode: rest = B2', await diff(A.rest, B.rest));
  same('B2 rest mode: cursor on the pot (2 s) = B2', await diff(A.hover, B.hover));
  check('B2 hover shows metal', (await diff(B.rest, B.hover)).max > 20);
  const s0 = await B.page.evaluate(() => window.__greek.stats.draws); await tick(B.page, '__greek', 0.05, 400);
  const s1 = await B.page.evaluate(() => window.__greek.stats.draws); await tick(B.page, '__greek', 0.05, 100);
  const s2 = await B.page.evaluate(() => window.__greek.stats.draws);
  check('B2 rest mode stops drawing once the hover has settled', s2 === s1, `draws ${s1 - s0} while fading, ${s2 - s1} after`);
  await A.page.close(); await B.page.close();
}
// ---------------------------------------------------------------- 3c. the appear sound (real clock)
// Headless Chrome lets an AudioContext run without a click; "blocked" is a context that never leaves 'suspended',
// as desktop Chrome makes one before the visitor's first click.
if (want('sound')) {
  const visit = async (blocked, query = '') => {
    const c = await browser.newContext({ viewport: { width: W, height: H } });
    await c.addInitScript((blocked) => {
      window.__acCount = 0;
      const AC = window.AudioContext;
      window.AudioContext = blocked
        ? class extends AC { constructor(...a) { super(...a); window.__acCount++; this.suspend(); } get state() { return 'suspended'; } }
        : class extends AC { constructor(...a) { super(...a); window.__acCount++; } };
    }, blocked);
    const p = await c.newPage(), errs = [];
    p.on('pageerror', (e) => errs.push(String(e)));
    await p.goto(HERO + query);
    await p.waitForFunction(() => window.__sound && window.__hero, null, { polling: 100 });
    return { c, p, errs, st: () => p.evaluate(() => ({ loop: window.__sound.loopOn(), ac: window.__acCount })) };
  };
  let v = await visit(false);
  const before = await v.st();
  await v.p.waitForFunction(() => window.__hero.intro() && window.__hero.intro().t0 !== null, null, { polling: 50, timeout: 120000 });
  await sleep(500); const started = await v.st();
  await v.p.waitForFunction(() => !window.__hero.introRunning(), null, { polling: 200, timeout: 60000 }); await sleep(800);
  const text = await v.st(); await sleep(4000); const end = await v.st();
  // (fahmi, Nov 26: src/core/sound.js: the room loop from the reveal on; the appearance, the text, the burn and a project opening silent)
  const api = await v.p.evaluate(() => Object.keys(window.__sound).sort().join(','));
  check('sound: no appear, burn or open sound (hover, press, pull, the crinkle and the loop only)', api === 'crinkle,hover,loopOn,onLoopChange,press,pull,toggleLoop,wake', api);
  check('sound: no AudioContext before the reveal starts', before.ac === 0 && !before.loop, JSON.stringify(before));
  check('sound: allowed, one context at the reveal and the room loop starts', started.ac === 1 && started.loop, JSON.stringify(started));
  check('sound: the text comes in silently (still one context)', text.ac === 1, JSON.stringify(text));
  check('sound: the room loop keeps playing at rest, no errors', end.loop && end.ac === 1 && !v.errs.length, JSON.stringify(end) + ' ' + v.errs.join(' | '));
  await v.c.close();
  v = await visit(true);
  await v.p.waitForFunction(() => !window.__hero.introRunning(), null, { polling: 200, timeout: 120000 }); await sleep(2500);
  const blocked = await v.st();
  const after = await v.p.evaluate(() => ({ live: window.__hero.ready, text: getComputedStyle(document.getElementById('intro-layer')).visibility }));
  check('sound: blocked, the reveal stays silent (no loop, no errors)', !blocked.loop && !v.errs.length && after.live,
    JSON.stringify(blocked) + ' ' + v.errs.join(' | '));
  await v.c.close();
  v = await visit(false, '?nointro'); await sleep(4000);
  const none = await v.st();
  check('sound: none with ?nointro before a click (no AudioContext)', none.ac === 0 && !none.loop, JSON.stringify(none));
  await v.c.close();
}
await browser.close();

// ---------------------------------------------------------------- 4. failures (real clock)
async function failCase(name, route, args, expect) {
  const br = await launch(args);
  const p = await br.newPage({ viewport: { width: 1280, height: 720 } });
  if (route) await p.route(route.url, route.handler);
  await p.goto(HERO); await sleep(12000);
  const state = () => p.evaluate(() => {
    const c = (document.querySelector('body > canvas') || document.querySelector('canvas'));
    const L = document.getElementById('intro-layer');
    return { canvas: c ? getComputedStyle(c).display : 'none', bg: getComputedStyle(document.body).backgroundImage, intro: L.className,
      next: document.getElementById('room-track').classList.contains('rm-on') ? 'flex' : 'none', live: !!(window.__hero && window.__hero.stats.hero > 0) };
  });
  const s0 = await state();
  await p.evaluate(() => window.scrollTo(0, 2 * innerHeight)); await sleep(3000); const s1 = await state();
  await br.close();
  const ok = expect(s0) && s1.next === 'flex';
  check('home ' + name, ok, JSON.stringify({ atRest: s0, scrolled: s1.next }));
}
const still = (s) => s.canvas === 'none' && s.bg.includes('plaster.jpg') && s.next === 'none' && s.intro === '';   // the text as HTML
const live = (s) => s.canvas === 'block' && s.live;
if (want('fail')) {
await failCase('missing map: still image, cards reachable', { url: '**/hero-v8/normal.webp', handler: (r) => r.abort() }, [], still);
await failCase('missing intro frame: plays on, live stone', { url: '**/frames/f17.jpg', handler: (r) => r.abort() }, [], live);
await failCase('hanging intro frame: skipped after 6 s, live stone', { url: '**/frames/f30.jpg', handler: () => {} }, [], live);
await failCase('no WebGL: still image, cards reachable', null, ['--disable-webgl', '--disable-3d-apis'], still);
}

await hero.close(); await b2.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
