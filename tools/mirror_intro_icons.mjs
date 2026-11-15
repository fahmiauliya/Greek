// The intro block's icons (tools/ref/intro-icons/, the Figma exports as given) -> public/intro/icons/.
// Figma lights them from the top right; the wall's baked key light is top left, so only the effects are
// mirrored: every feOffset dx changes sign, and the viewBox and filter regions grow 1 unit to the right so the
// shadow that now falls right is not cut off. The paths are left as they are; the paperclip's #1B1B1B stroke
// becomes the block's stone ink (INK in src/sections/intro-text.js), as the label beside it.
// Run: node tools/mirror_intro_icons.mjs
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const INK = '#1d1b18';
const SRC = join(import.meta.dirname, 'ref/intro-icons'), OUT = join(import.meta.dirname, '../public/intro/icons');
for (const f of readdirSync(SRC).filter((n) => n.endsWith('.svg'))) {
  let s = readFileSync(join(SRC, f), 'utf8');
  s = s.replace(/<feOffset dx="(-?[\d.]+)"/g, (m, dx) => `<feOffset dx="${-parseFloat(dx)}"`);
  s = s.replace(/(<filter [^>]*?width=")([\d.e-]+)"/g, (m, a, w) => a + (parseFloat(w) + 1) + '"');
  s = s.replace(/<svg ([^>]*?)width="([\d.]+)"([^>]*?)viewBox="0 0 ([\d.]+) ([\d.]+)"/, (m, a, w, b, vw, vh) =>
    `<svg ${a}width="${+(parseFloat(w) + 1).toFixed(4)}"${b}viewBox="0 0 ${+(parseFloat(vw) + 1).toFixed(4)} ${vh}"`);
  s = s.replace(/ style="display: block;"/, '').replace(/stroke="#1B1B1B"/g, 'stroke="' + INK + '"');
  writeFileSync(join(OUT, f), s);
  console.log(f);
}
