// The story pages' visuals as pictures, for the cursor water on hover (core/water-tile.js, project-detail.js): each
// visual (figure[data-tile]) exactly as the story page lays it out, once its live tile has drawn and its entrance has
// settled (what a visitor sees when they hover it at rest). The visuals keep their proportions at every window width
// (checked at 1280 / 1512 / 2048: the same aspect, the same picture scaled), so one set is made, at a 2048 px window
// (DPR 2) and scaled down on smaller ones: public/projects/<slug>/story-2048/<key>.png (made lossy webp by
// tools/story_stills_webp.py), listed in public/projects/story-tiles.json. The visuals that keep moving are left out
// (their picture would jump from the live frame). Needs the dev server: node tools/capture_story_stills.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const W = 2048, H = 1056, SETTLE = 2500;
export const MOVING = { 'selected-01': ['14'], 'selected-02': ['motion-02', 'motion-03', 'motion-12', 'motion-04'] };
const br = await chromium.launch({ executablePath: CHROME, headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const SLUGS = process.argv[2] ? process.argv[2].split(',') : ['selected-01', 'selected-02', 'selected-03'];   // (or: node tools/capture_story_stills.mjs selected-03)
const manifestPath = path.join(ROOT, 'public/projects/story-tiles.json');
const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : {};   // (the others kept)
for (const slug of SLUGS) {
  const p = await (await br.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 })).newPage();
  await p.goto(`http://localhost:5200/?nointro#project/${slug}`, { waitUntil: 'load' }); await p.waitForTimeout(3500);
  const keys = await p.evaluate(() => [...document.querySelectorAll('#pd .ps-gal figure[data-tile]')].map((f) => f.dataset.tile));
  const out = path.join(ROOT, 'public/projects', slug, `story-${W}`); fs.mkdirSync(out, { recursive: true });
  manifest[slug] = { width: W, keys: [] };
  for (const key of keys) {
    if ((MOVING[slug] || []).includes(key)) continue;
    await p.evaluate((k) => { const f = document.querySelector(`#pd .ps-gal figure[data-tile="${k}"]`), pd = document.getElementById('pd');
      pd.scrollTo(0, f.getBoundingClientRect().top + pd.scrollTop - Math.max(40, (innerHeight - f.getBoundingClientRect().height) / 2)); }, key);
    await p.waitForFunction((k) => { const f = document.querySelector(`#pd .ps-gal figure[data-tile="${k}"]`), s = f.querySelector('.pw-still');
      return !s || s.style.visibility === 'hidden'; }, key, { timeout: 20000 }).catch(() => {});
    await p.waitForTimeout(SETTLE);
    await p.evaluate(() => { const b = document.getElementById('pd-bar'); if (b) b.style.visibility = 'hidden'; for (const c of document.querySelectorAll('body > canvas')) if (getComputedStyle(c).position === 'fixed') c.style.visibility = 'hidden'; });
    const r = await p.evaluate((k) => document.querySelector(`#pd .ps-gal figure[data-tile="${k}"]`).getBoundingClientRect().toJSON(), key);
    await p.screenshot({ path: path.join(out, `${key}.png`), clip: { x: r.x, y: r.y, width: r.width, height: r.height } });
    await p.evaluate(() => { const b = document.getElementById('pd-bar'); if (b) b.style.visibility = ''; });
    manifest[slug].keys.push(key);
    console.log(slug, key, Math.round(r.width) + 'x' + Math.round(r.height), 'aspect', (r.width / r.height).toFixed(4));
  }
  await p.context().close();
}
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 1));
await br.close();
