// npm test: the browser checks for the hero pages, headless (no window opens).
//   - the shaders scroll8 / reveal5 load equal scroll7's inlined code
//   - scroll8 renders pixel-identical to scroll7, reveal5 to reveal4, B2 rest mode to B2
//     (and scroll9 to scroll8 before its burn zoom, and after scrolling back):
//     intro frames 0/12/24/47, rest with the cursor away, the cursor resting on a carving, the scroll burn
//   - scroll8 and B2 rest mode stop drawing once the hover has settled
//   - the home page survives a missing map, a missing or hanging intro frame and no WebGL
// Uses the installed Google Chrome (CHROME=/path/to/chrome to change it) with SwiftShader, and playwright-core.
// TEST_SIZE=2560x1306 npm test checks at another window size (default 1280x720). Takes a few minutes.
// TEST_ONLY=shaders,urls,intro,scroll,reveal,b2,fail runs only those groups.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createServer } from 'vite';
import { chromium } from 'playwright-core';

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
      const c = document.querySelector('canvas'); (c.getContext('webgl2') || c.getContext('webgl')).finish(); }, [hook, dt, Math.min(10, n - j)]);
  }
}
async function openManual(url, hook) {
  const p = await ctx.newPage();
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
  await tick(p, hook, 0.016, 10); out.rest = await p.screenshot();
  const [x, y] = [at[0] * W, at[1] * H];
  await p.mouse.move(x - 0.035 * W, y);
  for (let i = 1; i <= 10; i++) { await p.mouse.move(x - 0.035 * W + i * 0.0035 * W, y); await tick(p, hook, 0.016, 2); }
  await tick(p, hook, 0.016, 125); out.hover = await p.screenshot();
  out.page = p;
  return out;
}

// ---------------------------------------------------------------- clean URLs (as on Vercel)
if (want('urls')) for (const u of ['', 'hero-v7-scroll9', 'hero-v7-scroll9.html', 'archive/hero-v7-scroll7.html', 'hero-v7-reveal2/normal.png']) {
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
await browser.close();

// ---------------------------------------------------------------- 4. failures (real clock)
async function failCase(name, route, args, expect) {
  const br = await launch(args);
  const p = await br.newPage({ viewport: { width: 1280, height: 720 } });
  if (route) await p.route(route.url, route.handler);
  await p.goto(HERO); await sleep(12000);
  const state = () => p.evaluate(() => {
    const c = document.querySelector('canvas');
    return { canvas: c ? getComputedStyle(c).display : 'none', bg: getComputedStyle(document.body).backgroundImage,
      next: getComputedStyle(document.getElementById('next')).display, live: !!(window.__hero && window.__hero.stats.hero > 0) };
  });
  const s0 = await state();
  await p.evaluate(() => window.scrollTo(0, 2 * innerHeight)); await sleep(3000); const s1 = await state();
  await br.close();
  const ok = expect(s0) && s1.next === 'flex';
  check('home ' + name, ok, JSON.stringify({ atRest: s0, scrolled: s1.next }));
}
const still = (s) => s.canvas === 'none' && s.bg.includes('plaster.jpg') && s.next === 'none';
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
