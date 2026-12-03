// The About plaque's inscription as a mask for its height field (make_plaque_height.py): the three paragraphs laid out
// exactly as fahmi's Figma (Portfolio v1.0, 282:247: GFS Neohellenic capitals, 20 / 22 px, a 644 px column from 252 px
// down in the 1004 x 670 plaque frame, tracking 1.3 px on all three: fahmi, Nov 25; the first was -0.7 in Figma), white on black, rendered by Chrome with the
// site's own web font at SCALE device px per frame px. Needs the dev server (the font): node render_plaque_text.mjs
// -> out/plaque/plaque-text.png (1004 x 670 frame px x SCALE)
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');
const SCALE = Number(process.env.SCALE || 2.3);
// (fahmi, Nov 26: optical balance) the block's top in frame px: up from the Figma's 252 so the stone under the text is
// about 1.15 x the stone over it in the inner panel (frame px 189.3-606.2: the reference's 193-618); measured, see below
// (Dec 2: two paragraphs, 236 px tall, 4 + 6 lines: 273 keeps the stone under the text ~1.15 x the stone over it)
const TOP = Number(process.env.TOP || 273);
const P = [   // (fahmi, Dec 2 11:16 WIB: "just replace all text using that text about section": his two paragraphs, the full stops added)
  ['At Blissful Design, the projects ranged from websites and web apps to mobile products and branding. Some projects also involved implementation with code and Framer, so the work didn’t stop at the design files.', 1.3],
  ['Lately, front-end development and motion have become a bigger part of my work. More time goes into trying out interactions in the browser and seeing how the details feel once everything is moving. That’s one of the parts I enjoy most, being able to work on both the design and what happens after it leaves Figma.', 1.3],
];
const html = `<!doctype html><html><head><style>
  @font-face { font-family: 'GFS Neohellenic'; src: url(http://localhost:5200/intro/fonts/GFSNeohellenic-Regular.woff2) format('woff2'); }
  html, body { margin: 0; background: #000; }
  #f { position: relative; width: 1004px; height: 670px; }
  #t { position: absolute; left: 180px; top: ${TOP}px; width: 644px; display: flex; flex-direction: column; gap: 16px;
    font: 400 20px/22px 'GFS Neohellenic'; text-transform: uppercase; text-align: center; color: #fff; -webkit-font-smoothing: antialiased; }
  p { margin: 0; }
</style></head><body><div id="f"><div id="t">${P.map(([t, k]) => `<p style="letter-spacing:${k}px">${t}</p>`).join('')}</div></div></body></html>`;
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const p = await (await b.newContext({ viewport: { width: 1004, height: 670 }, deviceScaleFactor: SCALE })).newPage();
await p.route('**/__plaque_text', (r) => r.fulfill({ body: html, contentType: 'text/html; charset=utf-8' })); await p.goto('http://localhost:5200/__plaque_text');   // (same origin as the font)
await p.evaluate(() => document.fonts.load("20px 'GFS Neohellenic'")); await p.waitForTimeout(300);
const ok = await p.evaluate(() => document.fonts.check("20px 'GFS Neohellenic'"));
await p.screenshot({ path: 'out/plaque/plaque-text.png', clip: { x: 0, y: 0, width: 1004, height: 670 } });
console.log('font', ok, 'scale', SCALE, 'top', TOP);
await b.close();
