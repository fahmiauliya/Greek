// The site for Hostinger (fahmiauliya.com). Hostinger copies this repository's main branch into public_html; the
// .htaccess at the repository root shows only the built site in site/, so nothing else in the repo is reachable.
//   npm run build:hostinger    build the live pages into site/ and write the root .htaccess (then commit and push main)
// It changes nothing but dist-hostinger/ (gitignored), site/ and .htaccess. See HOSTINGER.md.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { PROJECTS, MARKDOWN } from './seo.mjs';

const ROOT = join(import.meta.dirname, '..');
const OUT = join(ROOT, 'dist-hostinger'), SITE = join(ROOT, 'site'), DEPLOY = join(ROOT, 'deploy/hostinger');
const run = (cmd, a, opts = {}) => execFileSync(cmd, a, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'inherit', 'inherit'], ...opts });
const fail = (m) => { console.error('build:hostinger: ' + m); process.exit(1); };

// 1. build only the live pages (vite.config.js: SITE_BUILD=hostinger -> index + about, into dist-hostinger/)
run(join(ROOT, 'node_modules/.bin/vite'), ['build'], { env: { ...process.env, SITE_BUILD: 'hostinger' } });

// 2. leave out what the live pages never use
for (const p of ['review', 'cta-wall2']) rmSync(join(OUT, p), { recursive: true, force: true });
for (const f of readdirSync(OUT)) if (/^hero-v7-scroll.*\.html$/.test(f)) rmSync(join(OUT, f));
const walk = (dir) => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
for (const p of walk(OUT)) if (p.endsWith('.DS_Store')) rmSync(p);

// 3. the checks: both pages there, and every root-absolute file the html / js / css names is in the output
// (Dec 27: and a page per project, beam.html …, and the sitemap and llms.txt: vite.config.js's seo plugin, scripts/seo.mjs;
// Dec 29: and each page's Markdown, index.md …)
for (const f of ['index.html', 'about.html', ...PROJECTS.map((p) => p.path + '.html'), 'robots.txt', 'sitemap.xml', 'llms.txt',
  ...MARKDOWN.map(([name]) => name + '.md')]) if (!existsSync(join(OUT, f))) fail(`${f} is missing from the build`);
const missing = new Set();
for (const p of walk(OUT).filter((p) => /\.(html|js|css)$/.test(p))) {
  for (const m of readFileSync(p, 'utf8').matchAll(/["'`(]\/((?:[\w.-]+\/)*[\w.-]+\.(?:png|jpe?g|webp|avif|svg|woff2|json|js|css))(?=[?#"'`)])/g)) {
    if (!existsSync(join(OUT, m[1]))) missing.add(`/${m[1]}  (named in ${relative(OUT, p)})`);
  }
}
if (missing.size) fail('files named but not in the build:\n  ' + [...missing].join('\n  '));

// 4. the 404 page, and the cache rules per folder (as vercel.json had them)
cpSync(join(DEPLOY, '404.html'), join(OUT, '404.html'));
const LONG = 'public, max-age=31536000, immutable', SHORT = 'public, max-age=3600, stale-while-revalidate=604800';
const cache = (dir, value, files) => {
  if (!existsSync(join(OUT, dir))) return;
  const rule = `Header set Cache-Control "${value}"`;
  writeFileSync(join(OUT, dir, '.htaccess'), `# cache rule for ${dir}/ (as vercel.json had it)\n<IfModule mod_headers.c>\n` +
    (files ? `  <FilesMatch "${files}">\n    ${rule}\n  </FilesMatch>\n` : `  ${rule}\n`) + '</IfModule>\n');
};
for (const d of ['assets', 'fonts', 'hero-v8', 'hero-v9', 'hero-v7-reveal2', 'hero-crop', 'hero-crop2']) cache(d, LONG);
for (const d of ['intro', 'about']) cache(d, SHORT, '\\.(webp|avif|jpe?g|png|svg|json|woff2)$');

// 5. into site/ (exactly the build: files gone from it go from site/ too), and the root .htaccess that serves it
run('rsync', ['-a', '--delete', OUT + '/', SITE + '/']);
cpSync(join(DEPLOY, '.htaccess'), join(ROOT, '.htaccess'));
const files = walk(SITE), bytes = files.reduce((s, p) => s + statSync(p).size, 0);
console.log(`build:hostinger: site/ ${files.length} files, ${(bytes / 1048576).toFixed(1)} MB, and .htaccess. Commit both with the source, then push main.`);
