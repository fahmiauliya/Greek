// Recent Work's "Next project" picture: the room's own wall (public/room-v5/wall.jpg, at the room's scale, 35% darker) with
// the lock from fahmi's Figma (822:1094) cut into it. 1715 x 1500 (343 x 300 at 5x), as the other covers.
//   node tools/make_recent_soon.mjs [LOCK.svg]   -> public/projects/recent-soon/cover.webp (needs Chrome)
import { chromium } from 'playwright-core'; import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.join(import.meta.dirname, '..'), wall = fs.readFileSync(path.join(ROOT, 'public/room-v5/wall.jpg')).toString('base64');
const lock = fs.readFileSync(process.argv[2] || path.join(ROOT, 'tools/recent-soon-lock.svg'), 'utf8');
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const p = await (await b.newContext({ viewport: { width: 343, height: 300 }, deviceScaleFactor: 5 })).newPage();
await p.setContent(`<body style="margin:0"><div style="position:relative;width:343px;height:300px;overflow:hidden;background:linear-gradient(rgba(0,0,0,.35) 0 0),url(data:image/jpeg;base64,${wall}) -420px -260px / auto 900px"><div style="position:absolute;left:149.5px;top:122px;width:44px;height:56px">${lock}</div></div>`);
await p.waitForTimeout(800);
const png = (await p.screenshot()).toString('base64');
const webp = await p.evaluate(async (d) => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); return c.toDataURL('image/webp', 0.9).split(',')[1]; }, png);
fs.mkdirSync(path.join(ROOT, 'public/projects/recent-soon'), { recursive: true }); fs.writeFileSync(path.join(ROOT, 'public/projects/recent-soon/cover.webp'), Buffer.from(webp, 'base64')); await b.close();
