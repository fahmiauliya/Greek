// Lists the real project covers present in public/projects/covers.json, which the detail page
// (src/sections/project-detail.js) reads: a project listed there shows its real cover on its card and as its page's
// hero; the others keep the dummy made in code. A project's entry is true for one cover (<slug>/cover.webp), or the
// widths of its size-matched stills (<slug>/cover-<W>.webp, made by tools/project-covers.mjs), smallest first.
// Run after adding or removing a cover:
//   node tools/covers-manifest.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'projects');
const out = {};
for (const slug of fs.existsSync(dir) ? fs.readdirSync(dir).sort() : []) {
  const sub = path.join(dir, slug);
  if (!fs.statSync(sub).isDirectory()) continue;
  const widths = fs.readdirSync(sub).map((f) => /^cover-(\d+)\.webp$/.exec(f)).filter(Boolean).map((m) => +m[1]).sort((a, b) => a - b);
  if (widths.length) out[slug] = widths;
  else if (fs.existsSync(path.join(sub, 'cover.webp'))) out[slug] = true;
}
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, 'covers.json'), JSON.stringify(out, null, 1) + '\n');
// the tiles' stills (tools/project-tiles.mjs): public/projects/<slug>/tiles-<G>/<key>.webp -> tiles.json,
// { slug: { widths: [G...], keys: [key...] } }, the keys in page order (shell.js's first row is the first two)
const tiles = {};
for (const slug of fs.existsSync(dir) ? fs.readdirSync(dir).sort() : []) {
  const sub = path.join(dir, slug);
  if (!fs.statSync(sub).isDirectory()) continue;
  const sets = fs.readdirSync(sub).map((f) => /^tiles-(\d+)$/.exec(f)).filter(Boolean).map((m) => +m[1]).sort((a, b) => a - b);
  if (!sets.length) continue;
  const order = (k) => (/^\d+$/.test(k) ? +k : +k.replace(/\D/g, ''));
  const keys = fs.readdirSync(path.join(sub, `tiles-${sets[0]}`)).filter((f) => f.endsWith('.webp')).map((f) => f.slice(0, -5)).sort((a, b) => order(a) - order(b));
  tiles[slug] = { widths: sets, keys };
}
fs.writeFileSync(path.join(dir, 'tiles.json'), JSON.stringify(tiles, null, 1) + '\n');
console.log('tiles.json:', Object.entries(tiles).map(([k, v]) => `${k} (${v.keys.length} tiles at ${v.widths.join(', ')})`).join(', ') || '(none)');
console.log('covers.json:', Object.keys(out).length ? Object.entries(out).map(([k, v]) => v === true ? k : `${k} (${v.join(', ')})`).join(', ') : '(none: the dummies show)');
