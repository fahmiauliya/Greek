import { existsSync, readdirSync, renameSync, rmdirSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { defineConfig } from 'vite';

// The site: index.html (/) plus every HTML file in pages/ (pages/about.html -> /about). New pages are found
// automatically: add pages/NAME.html and it is in the dev server and the build.
// archive/ (old versions, the B2 pot) runs in the dev server only (localhost:5200/archive/) and is never built.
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
      // the archived pages ask for their PNG maps (scroll7's 16-bit maps, scroll8's height8 and mask) at their old
      // address; they now live in archive/maps/
      server.middlewares.use((req, res, next) => {
        const m = /^\/((?:hero-v7-reveal2|hero-v8)\/[\w.-]+\.png)(\?.*)?$/.exec(req.url);
        if (m && !existsSync(join(ROOT, 'public', m[1])) && existsSync(join(ROOT, 'archive/maps', m[1]))) req.url = '/archive/maps/' + m[1];
        next();
      });
    },
    configurePreviewServer(server) { server.middlewares.use(projects); server.middlewares.use(route(join(ROOT, 'dist'))); },
    closeBundle() {                     // dist/pages/NAME.html -> dist/NAME.html (the URL /NAME)
      const out = join(ROOT, OUT, 'pages');
      if (!existsSync(out)) return;
      for (const f of readdirSync(out)) renameSync(join(out, f), join(ROOT, OUT, f));
      rmdirSync(out);
    },
  };
}

export default defineConfig({
  appType: 'mpa',             // no single-page fallback: a missing page is a 404, as on Vercel
  // the project pages' coded pieces (src/projects/, from the Personal Website): React's JSX, and its '@shared' helpers
  oxc: { jsx: { runtime: 'automatic', importSource: 'react' } },
  resolve: { alias: { '@shared': resolve(ROOT, 'src/projects/shared') } },
  plugins: [cleanUrls()],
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
