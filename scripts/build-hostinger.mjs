// The site for Hostinger (fahmiauliya.com): build the live pages, check them, and put them on the `hostinger` branch,
// which Hostinger pulls into public_html (no build on the server). See HOSTINGER.md.
//   npm run build:hostinger              build, check, commit on the hostinger branch (local)
//   npm run build:hostinger -- --push    the same, then push the hostinger branch
//   npm run build:hostinger -- --no-commit   build, check and sync into .hostinger/ only (nothing committed)
// It changes nothing in the main working tree but dist-hostinger/ and .hostinger/ (both gitignored).
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = join(import.meta.dirname, '..');
const OUT = join(ROOT, 'dist-hostinger'), WT = join(ROOT, '.hostinger'), DEPLOY = join(ROOT, 'deploy/hostinger');
const BRANCH = 'hostinger';
const args = new Set(process.argv.slice(2));
const PUSH = args.has('--push'), COMMIT = !args.has('--no-commit');
const run = (cmd, a, opts = {}) => execFileSync(cmd, a, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], ...opts });
const git = (a, cwd = ROOT) => run('git', a, { cwd }).trim();
const fail = (m) => { console.error('build:hostinger: ' + m); process.exit(1); };

if (PUSH && !COMMIT) fail('--push needs a commit (drop --no-commit)');
if (PUSH && git(['status', '--porcelain', '--untracked-files=no'])) fail('main has uncommitted changes: commit them first, so the site matches main');

// 1. build only the live pages (vite.config.js: SITE_BUILD=hostinger -> index + about, into dist-hostinger/)
run(join(ROOT, 'node_modules/.bin/vite'), ['build'], { env: { ...process.env, SITE_BUILD: 'hostinger' }, stdio: ['ignore', 'inherit', 'inherit'] });

// 2. leave out what the live pages never use
for (const p of ['review', 'cta-wall2']) rmSync(join(OUT, p), { recursive: true, force: true });
for (const f of readdirSync(OUT)) if (/^hero-v7-scroll.*\.html$/.test(f)) rmSync(join(OUT, f));
const walk = (dir) => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
for (const p of walk(OUT)) if (p.endsWith('.DS_Store')) rmSync(p);

// 3. the checks: both pages there, and every root-absolute file the html / js / css names is in the output
for (const f of ['index.html', 'about.html']) if (!existsSync(join(OUT, f))) fail(`${f} is missing from the build`);
const missing = new Set();
for (const p of walk(OUT).filter((p) => /\.(html|js|css)$/.test(p))) {
  for (const m of readFileSync(p, 'utf8').matchAll(/["'`(]\/((?:[\w.-]+\/)*[\w.-]+\.(?:png|jpe?g|webp|avif|svg|woff2|json|js|css))(?=[?#"'`)])/g)) {
    if (!existsSync(join(OUT, m[1]))) missing.add(`/${m[1]}  (named in ${relative(OUT, p)})`);
  }
}
if (missing.size) fail('files named but not in the build:\n  ' + [...missing].join('\n  '));

// 4. the server's pieces: the root .htaccess, the 404 page, an about/ fallback for /about/, the cache rules per folder
cpSync(join(DEPLOY, '.htaccess'), join(OUT, '.htaccess'));
cpSync(join(DEPLOY, '404.html'), join(OUT, '404.html'));
mkdirSync(join(OUT, 'about'), { recursive: true });
cpSync(join(OUT, 'about.html'), join(OUT, 'about/index.html'));   // (if the server adds a slash before the rewrite)
const LONG = 'public, max-age=31536000, immutable', SHORT = 'public, max-age=3600, stale-while-revalidate=604800';
const cache = (dir, value, files) => {
  if (!existsSync(join(OUT, dir))) return;
  const rule = `Header set Cache-Control "${value}"`;
  writeFileSync(join(OUT, dir, '.htaccess'), `# cache rule for ${dir}/ (as vercel.json had it)\n<IfModule mod_headers.c>\n` +
    (files ? `  <FilesMatch "${files}">\n    ${rule}\n  </FilesMatch>\n` : `  ${rule}\n`) + '</IfModule>\n');
};
for (const d of ['assets', 'hero-v8', 'hero-v7-reveal2']) cache(d, LONG);
for (const d of ['intro', 'about']) cache(d, SHORT, '\\.(webp|avif|jpe?g|png|svg|json|woff2)$');

// 5. the hostinger branch, in its own worktree at .hostinger/ (an orphan branch: the site's files only)
if (!existsSync(join(WT, '.git'))) {
  const local = run('git', ['branch', '--list', BRANCH]).trim();
  let remote = '';
  try { remote = run('git', ['ls-remote', '--heads', 'origin', BRANCH]).trim(); } catch { /* offline: start locally */ }
  if (local) git(['worktree', 'add', WT, BRANCH]);
  else if (remote) { git(['fetch', 'origin', `${BRANCH}:${BRANCH}`]); git(['worktree', 'add', WT, BRANCH]); }
  else {
    git(['worktree', 'add', '--detach', WT]);
    git(['checkout', '--orphan', BRANCH], WT);
    git(['rm', '-rfq', '.'], WT);
  }
}
run('rsync', ['-a', '--delete', '--exclude', '.git', OUT + '/', WT + '/']);
const files = walk(OUT), bytes = files.reduce((s, p) => s + statSync(p).size, 0);
console.log(`build:hostinger: ${files.length} files, ${(bytes / 1048576).toFixed(1)} MB in .hostinger/ (branch ${BRANCH})`);
if (!COMMIT) { console.log('build:hostinger: --no-commit: nothing committed'); process.exit(0); }
git(['add', '-A'], WT);
if (!git(['status', '--porcelain'], WT)) console.log('build:hostinger: no change since the last deploy');
else {
  const d = new Date(), pad = (n) => String(n).padStart(2, '0');
  const msg = `Deploy ${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())} from main ${git(['rev-parse', '--short', 'main'])}`;
  git(['commit', '-qm', msg], WT);
  console.log('build:hostinger: ' + msg);
}
if (PUSH) { run('git', ['push', 'origin', BRANCH], { cwd: WT, stdio: ['ignore', 'inherit', 'inherit'] }); console.log('build:hostinger: pushed ' + BRANCH); }
