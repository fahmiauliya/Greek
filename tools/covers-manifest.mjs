// Lists the real project covers present (public/projects/<slug>/cover.webp) in public/projects/covers.json, which the
// detail page (src/sections/project-detail.js) reads: a project listed there shows its real cover on its card and as
// its page's hero; the others keep the dummy made in code. Run after adding or removing a cover:
//   node tools/covers-manifest.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'projects');
const out = {};
for (const slug of fs.existsSync(dir) ? fs.readdirSync(dir).sort() : []) {
  if (fs.existsSync(path.join(dir, slug, 'cover.webp'))) out[slug] = true;
}
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, 'covers.json'), JSON.stringify(out, null, 1) + '\n');
console.log('covers.json:', Object.keys(out).length ? Object.keys(out).join(', ') : '(none: the dummies show)');
