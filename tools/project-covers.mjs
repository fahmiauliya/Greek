// The card stills of the coded covers (Beam, Bifrost: src/projects/shell.js), made from the live covers themselves:
// each cover's t = 0 frame (reduced motion holds every clock at 0), the whole 806 x 706 design frame, captured at the
// size the page's cover box shows it at for a few window sizes (DPR 2), saved as
// public/projects/<slug>/cover-<W>.webp, W its width in px. The page picks the smallest at least as wide as its box
// needs (project-detail.js), so at these window sizes the still and the live cover are pixel for pixel the same
// where one hands over to the other; between them the nearest larger still is scaled down.
//
// Needs the dev server (npm run dev, port 5200). Then: node tools/project-covers.mjs && node tools/covers-manifest.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const SLUGS = process.argv[2] ? process.argv[2].split(',') : ['selected-01', 'selected-02'];   // (or: node tools/project-covers.mjs selected-02)
const SIZES = [[390, 844], [1280, 800], [1440, 900], [1512, 982], [1920, 1080], [2048, 1056]];

const br = await chromium.launch({ executablePath: CHROME, headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
for (const slug of SLUGS) {
  for (const [w, h] of SIZES) {
    const ctx = await br.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
    const p = await ctx.newPage();
    await p.goto(`http://localhost:5200/hero-v7-scroll11#project/${slug}`, { waitUntil: 'load' });
    await p.waitForFunction(() => { const d = document.querySelector('#pd .pd-live'); return d && d.style.visibility === ''; }, null, { timeout: 30000 });
    await p.evaluate(() => {                         // the live cover alone, unclipped: its whole frame
      for (const c of document.querySelectorAll('#pd .pd-img > canvas')) c.style.visibility = 'hidden';
      document.querySelector('#pd .pd-live').style.overflow = 'visible';
      document.getElementById('pd-bar').hidden = true;
    });
    await p.waitForTimeout(1200);
    const r = await p.evaluate(() => document.querySelector('#pd .pd-live > div').getBoundingClientRect().toJSON());   // the frame
    const W = Math.round(r.width * 2), out = path.join(ROOT, 'public/projects', slug, `cover-${W}.webp`);
    const png = await p.screenshot({ clip: { x: r.x, y: r.y, width: r.width, height: Math.floor(r.height * 2) / 2 }, type: 'png' });
    fs.mkdirSync(path.dirname(out), { recursive: true });
    const tmp = out + '.png'; fs.writeFileSync(tmp, png);
    await ctx.close();
    // PNG to WebP (quality 94) with Chrome's own encoder: drawn on a canvas in a blank page
    const q = await br.newPage();
    const b64 = await q.evaluate(async (data) => {
      const im = new Image(); im.src = 'data:image/png;base64,' + data; await im.decode();
      const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0);
      return c.toDataURL('image/webp', 0.94).split(',')[1];
    }, png.toString('base64'));
    await q.close();
    fs.writeFileSync(out, Buffer.from(b64, 'base64')); fs.unlinkSync(tmp);
    console.log(slug, `${w}x${h}`, '->', path.relative(ROOT, out), (fs.statSync(out).size / 1024).toFixed(0) + ' kB');
  }
}
await br.close();
