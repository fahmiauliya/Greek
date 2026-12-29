import { existsSync, readdirSync, readFileSync, renameSync, rmdirSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { defineConfig } from 'vite';
import { PROJECTS, staticContent, jsonLd, projectPage, sitemap, llms, markdown, MARKDOWN } from './scripts/seo.mjs';

// The site: index.html (/) plus every HTML file in pages/ (pages/about.html -> /about). New pages are found
// automatically: add pages/NAME.html and it is in the dev server and the build.
const ROOT = import.meta.dirname;
const PAGES = join(ROOT, 'pages');
const pageNames = () => readdirSync(PAGES).filter((f) => f.endsWith('.html')).map((f) => f.slice(0, -5));
// SITE_BUILD=hostinger (scripts/build-hostinger.mjs): only the live pages, into dist-hostinger/. Unset: as before
const LIVE = process.env.SITE_BUILD === 'hostinger', LIVE_PAGES = ['about'], OUT = LIVE ? 'dist-hostinger' : 'dist';

// clean URLs in dev and preview, as Vercel serves them (vercel.json cleanUrls): /about and /about.html
function cleanUrls() {
  const route = (dir) => (req, res, next) => {
    const [path, query = ''] = req.url.split('?');
    const m = /^\/([\w-]+)(\.html)?$/.exec(path);
    if (m && existsSync(join(dir, m[1] + '.html'))) req.url = (dir === PAGES ? '/pages/' : '/') + m[1] + '.html' + (query && '?' + query);
    next();
  };
  // (fahmi, Dec 15) a project's own address (/beam, any case, a trailing slash too) is the home page, which opens it
  // (src/core/project-path.js); deploy/hostinger/.htaccess does the same on the live site
  const projects = (req, res, next) => {
    const [path, query = ''] = req.url.split('?');
    if (/^\/(beam|bifrost|almanac|avea|ovid|floral)\/?$/i.test(path)) req.url = '/index.html' + (query && '?' + query);
    next();
  };
  return {
    name: 'clean-urls',
    configureServer(server) {
      server.middlewares.use(projects);
      server.middlewares.use(route(PAGES));
    },
    // (the build has a page per project, dist/beam.html: that first, the home page for any other spelling)
    configurePreviewServer(server) { server.middlewares.use(route(join(ROOT, 'dist'))); server.middlewares.use(projects); },
    closeBundle() {                     // dist/pages/NAME.html -> dist/NAME.html (the URL /NAME)
      const out = join(ROOT, OUT, 'pages');
      if (!existsSync(out)) return;
      for (const f of readdirSync(out)) renameSync(join(out, f), join(ROOT, OUT, f));
      rmdirSync(out);
    },
  };
}

// (Dec 27) search engines and AI agents (scripts/seo.mjs: the words, and why): the page's words and the JSON-LD into
// index.html and pages/about.html, a page per project (/beam: its own title, description, canonical and words; in dev
// the home page is served for /beam and gets the same changes), /sitemap.xml and /llms.txt. (Dec 29) and each page's
// words as Markdown, index.md, about.md, beam.md …: in dev, as deploy/hostinger/.htaccess serves them, at the page's own
// address for a request that asks for Markdown (Accept: text/markdown), and at /index.md …
function seo() {
  const MD = 'text/markdown; charset=utf-8';
  const md = (page) => () => markdown(page, readFileSync(join(PAGES, 'about.html'), 'utf8'));
  const files = { '/sitemap.xml': ['application/xml; charset=utf-8', sitemap], '/llms.txt': ['text/plain; charset=utf-8', llms],
    ...Object.fromEntries(MARKDOWN.map(([name, , page]) => ['/' + name + '.md', [MD, md(page)]])) };
  const projectAt = (url) => { const m = /^\/([a-z]+)\/?(?:[?#]|$)/i.exec(url || ''); return m && PROJECTS.find((p) => p.path === m[1].toLowerCase()); };
  return {
    name: 'seo',
    transformIndexHtml(html, ctx) {
      const page = /about\.html$/.test(ctx.filename) ? 'about' : 'home';
      html = html.replace('<!-- @static-content -->', () => staticContent()).replace('<!-- @json-ld -->', () => jsonLd(page));
      const p = page === 'home' && ctx.server && projectAt(ctx.originalUrl);
      return p ? projectPage(html, p) : html;
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = (req.originalUrl || req.url).split('?')[0];   // (as asked: clean-urls has already turned /beam into /index.html)
        let f = files[path];
        const twin = /text\/markdown/i.test(req.headers.accept || '') && MARKDOWN.find(([, re]) => re.test(path));
        if (twin) f = [MD, md(twin[2])];
        if (!f) return next();
        if (f[0] === MD) res.setHeader('Vary', 'Accept');
        res.setHeader('Content-Type', f[0]); res.end(f[1]());
      });
    },
    generateBundle() {
      for (const [name, [, make]] of Object.entries(files)) this.emitFile({ type: 'asset', fileName: name.slice(1), source: make() });
    },
    closeBundle() {
      const out = join(ROOT, OUT), home = join(out, 'index.html');
      if (!existsSync(home)) return;
      const html = readFileSync(home, 'utf8');
      for (const p of PROJECTS) writeFileSync(join(out, p.path + '.html'), projectPage(html, p));
    },
  };
}

export default defineConfig({
  appType: 'mpa',             // no single-page fallback: a missing page is a 404, as on Vercel
  // the project pages' coded pieces (src/projects/, from the Personal Website): React's JSX, and its '@shared' helpers
  oxc: { jsx: { runtime: 'automatic', importSource: 'react' } },
  resolve: { alias: { '@shared': resolve(ROOT, 'src/projects/shared') } },
  plugins: [cleanUrls(), seo()],
  // the built site (site/, dist-hostinger/: npm run build:hostinger) is output, not source: dev neither watches nor scans it
  server: { port: 5200, strictPort: true, watch: { ignored: ['**/site/**', '**/dist-hostinger/**'] } },
  optimizeDeps: { entries: ['**/*.html', '!site/**', '!dist-hostinger/**'] },
  preview: { port: 5200, strictPort: true },
  build: {
    ...(LIVE ? { outDir: OUT } : {}),
    chunkSizeWarningLimit: 600,  // three.js alone is 526 kB
    rolldownOptions: {          // Vite 8's name for build.rollupOptions (the old name still works but is deprecated)
      input: {
        index: resolve(ROOT, 'index.html'),
        ...Object.fromEntries((LIVE ? LIVE_PAGES : pageNames()).map((n) => [n, resolve(PAGES, n + '.html')])),
      },
    },
  },
});
