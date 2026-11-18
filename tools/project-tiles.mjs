// The tiles' stills for the real project pages (src/projects/shell.js): every Beam and Bifrost tile's t = 0 frame at
// its size on the page, made from the live tiles themselves (their clocks held at 0, as the page holds them until
// their still is hidden), at DPR 2, for a few gallery widths (the window's width less its 4vw sides: 92%), saved as
// public/projects/<slug>/tiles-<G>/<key>.webp. The page uses the set nearest above its gallery width.
//
// Needs the dev server (npm run dev, port 5200). Then: node tools/project-tiles.mjs && node tools/covers-manifest.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const SLUGS = process.argv[2] ? process.argv[2].split(',') : ['selected-01', 'selected-02'];
const WIDTHS = [390, 1512, 2048];                    // windows (the gallery: 32 px less)
const QUALITY = 0.92;

const br = await chromium.launch({ executablePath: CHROME, headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
const enc = await br.newPage();                      // WebP encoding with Chrome's own encoder
for (const slug of SLUGS) {
  for (const w of WIDTHS) {
    const ctx = await br.newContext({ viewport: { width: w, height: w < 600 ? 900 : 1800 }, deviceScaleFactor: 2 });
    const p = await ctx.newPage(); p.setDefaultTimeout(120000);
    // the tiles' clocks stay held at 0 (the page releases them when it hides a still), and no stills show
    await p.addInitScript(() => {
      const hold = (n) => { if (n.nodeType === 1 && n.classList.contains('pw-host') && !n.hasAttribute('data-hold')) n.dataset.hold = ''; };
      new MutationObserver((ms) => { for (const m of ms) { if (m.type === 'attributes') hold(m.target); else m.addedNodes.forEach(hold); } })
        .observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-hold'] });   // (every live tile, from its first render)
      addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = '.pw-still { visibility: hidden !important; }'; document.head.appendChild(st); });
    });
    await p.goto(`http://localhost:5200/hero-v7-scroll11?nointro#project/${slug}`, { waitUntil: 'load' });
    await p.waitForFunction(() => document.querySelector('#pd .pd-live'), null, { timeout: 30000 });
    const H = await p.evaluate(() => document.getElementById('pd').scrollHeight);
    for (let y = 0; y < H; y += 300) { await p.evaluate((y) => document.getElementById('pd').scrollTo(0, y), y); await p.waitForTimeout(120); }
    const G = await p.evaluate(() => Math.round(document.querySelector('#pd section.pw-gal > section').getBoundingClientRect().width));
    const dir = path.join(ROOT, 'public/projects', slug, `tiles-${G}`);
    fs.mkdirSync(dir, { recursive: true });
    const keys = await p.evaluate(() => [...document.querySelectorAll('#pd figure[data-tile]')].map((f) => f.dataset.tile));
    for (const key of keys) {
      const sel = `#pd figure[data-tile="${key}"]`;
      await p.evaluate((sel) => document.querySelector(sel).scrollIntoView({ block: 'center' }), sel);
      await p.waitForFunction((sel) => { const h = document.querySelector(sel + ' > .pw-host'); return h && h.querySelector('.scene-fit-stage > *'); }, sel, { timeout: 30000 }).catch(() => {});
      await p.waitForTimeout(1500);
      const r = await p.evaluate((sel) => document.querySelector(sel).getBoundingClientRect().toJSON(), sel);
      // on the device-pixel grid the browser paints the figure on (its edges rounded to whole device px), so the still,
      // laid at the figure's top left, meets the live tile pixel for pixel
      const snap = (v) => Math.round(v * 2) / 2, x0 = snap(r.x), y0 = snap(r.y);
      const png = await p.screenshot({ clip: { x: x0, y: y0, width: snap(r.x + r.width) - x0, height: snap(r.y + r.height) - y0 }, type: 'png' });
      const b64 = await enc.evaluate(async ([data, q]) => {
        const im = new Image(); im.src = 'data:image/png;base64,' + data; await im.decode();
        const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0);
        return c.toDataURL('image/webp', q).split(',')[1];
      }, [png.toString('base64'), QUALITY]);
      fs.writeFileSync(path.join(dir, `${key}.webp`), Buffer.from(b64, 'base64'));
    }
    const kb = fs.readdirSync(dir).reduce((a, f) => a + fs.statSync(path.join(dir, f)).size, 0) / 1024;
    console.log(slug, `window ${w}`, `-> ${path.relative(ROOT, dir)}/ (${keys.length} tiles, ${kb.toFixed(0)} kB)`);
    await ctx.close();
  }
}
await br.close();
