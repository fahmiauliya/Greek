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
const TOP = Number(process.env.TOP || 235);
const P = [
  ['I’m a product designer focused on simplifying complex product problems into clear solutions. I usually start by understanding the problem, shaping the flow, and designing the interface. I stay involved beyond Figma through prototyping, motion, design systems, code implementation, and Framer implementation.', 1.3],
  ['Previously, I worked at Blissful Studio, where I worked across websites, web apps, mobile products, brand identity, and other digital experiences.', 1.3],
  ['More recently, I’ve been focused on product design, design systems, interaction, and design-to-code, finding better ways for design and<br>engineering to work together.', 1.3],   // (fahmi, Nov 26: a forced break, no lone "together." on the stone)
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
