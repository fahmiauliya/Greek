# Hostinger: fahmiauliya.com

Hostinger copies this repository's `main` branch into `public_html`. Nothing is built on the server: the
finished site is committed in `site/`, and the `.htaccess` at the repository root makes only `site/` visible.
The source next to it (`src/`, `tools/`, `package.json` …) answers 404 on the web.

## Publish

1. Edit the source as usual (`npm run dev`, localhost:5200).
2. `npm run build:hostinger`: builds the live pages (`/` and `/about`) into `site/`, checks that every file
   the pages name is there, and writes the root `.htaccess`.
3. Commit `site/` and `.htaccess` together with the source change, and push `main`.
4. Hostinger deploys it (auto-deployment), or click Deploy on its Git page.

A push to `main` without step 2 leaves the live site as it was (`site/` only changes when it is rebuilt).
Nobody edits `site/` by hand: every build replaces it.

## Hostinger settings

Website Dashboard → Advanced → Git:

- Repository: `fahmiauliya/Greek` (`https://github.com/fahmiauliya/Greek.git`)
- Branch: `main`
- Root directory: `public_html`
- Auto-deployment: on (every push to `main` redeploys)

The branch `hostinger` on GitHub is the earlier way (the finished site alone); once Hostinger uses `main`,
it is no longer needed.

If GitHub does not list the Greek repository, give the Hostinger GitHub app access to it
(GitHub → Settings → Applications → Hostinger → Configure → repository access).

## Verification

After a deploy, check on desktop and mobile:

- `https://fahmiauliya.com/` loads (hero, the projects, the contact section).
- `/about` typed directly, and reloaded, shows the About page.
- A project link, e.g. `https://fahmiauliya.com/#project/selected-01`, opens the project; it stays
  open after a reload.
- A wrong address, e.g. `/nope`, shows "Page not found"; `/package.json` is not found either.
- The favicon shows in the tab.
- `/robots.txt`, `/sitemap.xml` and `/llms.txt` load; `/beam` shows Beam (its tab title starts with "Beam").
- Markdown for agents: `curl -H "Accept: text/markdown" https://fahmiauliya.com/` starts `# Fahmi Auliya`, and the
  same address in a browser still shows the site.
- Search engines and AI agents: hPanel → Analytics, run the AI-readiness scan again; Google Search Console →
  Sitemaps, submit `https://fahmiauliya.com/sitemap.xml`.

If old HTML persists after a successful deployment, clear the Hostinger website cache and refresh.
Local build success alone does not confirm the deployment.

## What the root .htaccess does

From `deploy/hostinger/.htaccess`:

- no folder listings; missing pages show `site/404.html` ("Page not found", back to home);
- `/.well-known/` (the server's certificate checks) passes through untouched;
- `/` shows `site/index.html`, `/about` and `/about/` show `site/about.html` (the address stays as typed;
  `about/` itself is the About page's pictures), every other address is looked up in `site/`;
- a request that asks for Markdown (`Accept: text/markdown`) at `/`, `/about` or a project's address gets
  `site/index.md`, `about.md`, `beam.md` … instead; those pages answer with `Vary: Accept`;
- a project's address, `/beam`, `/bifrost`, `/almanac`, `/avea`, `/ovid`, `/floral` (any case, a trailing slash
  too), shows its own page, `site/beam.html` … (the home page with the project's title, description and canonical);
- the old trial pages `/hero-v7-scroll11` and `/hero-v7-scroll13` go to `/`;
- the file types for webp, avif, woff2, wasm, svg and md; compressed text files; pages, their Markdown,
  `robots.txt`, `llms.txt` and `sitemap.xml` checked for a new version on every visit; the home page's `Link` headers name `/llms.txt` and
  `/sitemap.xml`.

The build also puts a small `.htaccess` in `site/assets/`, `site/hero-v8/`, `site/hero-v7-reveal2/` (kept a
year: their files never change) and in `site/intro/`, `site/about/` (pictures kept an hour, then refreshed in
the background), as `vercel.json` had them. `vercel.json` stays for Vercel and is not used by Hostinger.
