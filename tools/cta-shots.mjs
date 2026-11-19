// Stills and timings of the contact section's turning column (src/sections/cta-wall.js), in headless Chrome on the
// GPU, from the running dev server (default http://localhost:5200).
// Run: node tools/cta-shots.mjs [WxH[@dpr]] [out_dir]     e.g. node tools/cta-shots.mjs 2560x1320 tools/work/story/shots
//   writes scene-1..5.png (each scene in the middle), between-N.png (half way to the next), hover-N.png (the fringes
//   at the cursor), and prints the mean brightness of each still and the GPU time per frame (gl.finish).
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const URL_ = (process.env.URL || 'http://localhost:5200') + '/hero-v7-scroll11?nointro&cta=1';
const [size, dprS] = (process.argv[2] || '1800x1003@2').split('@');
const [W, H] = size.split('x').map(Number), DPR = Number(dprS || 1);
const OUT = process.argv[3] || 'tools/work/story/shots';
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: DPR });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(String(e)));
await page.goto(URL_);
await page.waitForFunction(() => window.__ctaWall && window.__ctaWall.state.loaded, null, { timeout: 120000 });
await page.evaluate(() => document.getElementById('pcta').scrollIntoView());
await page.waitForTimeout(1500);
const info = await page.evaluate(() => {
  const c = document.querySelector('#pcta canvas'); const gl = c.getContext('webgl2');
  return { renderer: gl.getParameter(gl.RENDERER), maxTex: gl.getParameter(gl.MAX_TEXTURE_SIZE), canvas: [c.width, c.height], small: window.__ctaWall.state.small };
});
const SET = JSON.parse(process.env.SET || '{}');
await page.evaluate((S) => { for (const k in S) window.__ctaWall.set(k, S[k]); }, SET);
const ONLY = (process.env.ONLY || '1,2,3,4,5').split(',').map(Number);
console.log(W + 'x' + H + '@' + DPR, JSON.stringify(info));
const timing = () => page.evaluate(() => {
  const api = window.__ctaWall, gl = document.querySelector('#pcta canvas').getContext('webgl2');
  const px = new Uint8Array(4), sync = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
  api.draw(); sync();
  const t0 = performance.now(); for (let i = 0; i < 20; i++) { api.draw(); sync(); } return (performance.now() - t0) / 20;
});
const mean = async (file) => {
  const buf = await page.locator('#pcta').screenshot({ path: file });
  return buf.length;
};
const lum = () => page.evaluate(() => new Promise((res) => {
  const c = document.querySelector('#pcta canvas'); const w = 320, h = Math.round(320 * c.height / c.width);
  const o = document.createElement('canvas'); o.width = w; o.height = h; const x = o.getContext('2d');
  window.__ctaWall.draw(); x.drawImage(c, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
  res(s / (w * h));
}));
for (const i of ONLY) {
  await page.evaluate((i) => window.__ctaWall.scene(i), i);
  await mean(`${OUT}/scene-${i}.png`);
  const ms = await timing();
  console.log(`scene ${i}: mean ${(await lum()).toFixed(1)}/255, ${ms.toFixed(2)} ms/frame`);
  await page.evaluate((i) => { const m = window.__ctaWall; const s = m.state; m.setOffset((s.turn / 6.2832) * 10240 + 10240 / 10, s.drift + 10240 / 10 * 1.5562); }, i);
  await mean(`${OUT}/between-${i}.png`);
  console.log(`between ${i}: mean ${(await lum()).toFixed(1)}/255`);
}
for (const i of (process.env.HOVER ? [1, 5] : [])) {
  await page.evaluate((i) => { window.__ctaWall.scene(i); window.__ctaWall.hoverAt(innerWidth * 0.5 - 60, innerHeight * 0.5 - 40, 1); }, i);
  await mean(`${OUT}/hover-${i}.png`);
  console.log(`hover ${i}: ${(await timing()).toFixed(2)} ms/frame`);
}
console.log('console errors:', errors.length, errors.slice(0, 5));
await browser.close();
