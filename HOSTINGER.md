# Hostinger: fahmiauliya.com

Hostinger pulls the `hostinger` branch of this repository into `public_html`. Nothing is built on the
server: the branch holds the finished site only (no source, no history from `main`).

## Publish

```sh
npm run build:hostinger -- --push
```

This builds the live pages (`/` and `/about`) into `dist-hostinger/`, checks that every file the pages
name is there, adds the server files (below), commits the result on the `hostinger` branch (its worktree
is `.hostinger/`) as "Deploy DATE from main HASH", and pushes it. It refuses to push while `main` has
uncommitted changes, so the live site always matches a commit on `main`. Without `--push` it commits
locally only; with `--no-commit` it only builds and syncs `.hostinger/`, for a look before publishing.

Nobody edits the `hostinger` branch by hand: every deploy replaces its files with a fresh build.

## Hostinger settings

Website Dashboard → Advanced → Git:

- Repository: `fahmiauliya/Greek` (`https://github.com/fahmiauliya/Greek.git`)
- Branch: `hostinger`
- Root directory: `public_html`
- Auto-deployment: on (every push to `hostinger` redeploys)

## First switch from the old site

The old site (Personal Website) deployed its whole repository into `public_html`. Once:

1. On the Git page, open the menu of the connected `Personal-Website` repository and choose
   "Disconnect from repository".
2. In File Manager, clear the old site's files from `public_html`: `index.html`, `favicon.svg`,
   `assets/`, `about/`, `projects/`, `src/`, `scripts/`, `public/`, `vendor/`, `package.json`,
   `package-lock.json`, `README.md`, `HOSTINGER.md`, `.htaccess` and the other files it left there.
3. Connect `fahmiauliya/Greek` with branch `hostinger` and root directory `public_html`, then Deploy.
   If GitHub does not list the Greek repository, give the Hostinger GitHub app access to it
   (GitHub → Settings → Applications → Hostinger → Configure → repository access).
4. Turn auto-deployment on.

## Verification

After a deploy, check on desktop and mobile:

- `https://fahmiauliya.com/` loads (hero, the projects, the contact section).
- `/about` typed directly, and reloaded, shows the About page.
- A project link, e.g. `https://fahmiauliya.com/#project/selected-01`, opens the project; it stays
  open after a reload.
- A wrong address, e.g. `/nope`, shows "Page not found".
- The favicon shows in the tab.

If old HTML persists after a successful deployment, clear the Hostinger website cache and refresh.
Local build success alone does not confirm the deployment.

## What the server files do

- `.htaccess` at the root (from `deploy/hostinger/.htaccess`): no folder listings; `/about` and
  `/about/` show the About page (`about.html`; `about/` itself is the page's pictures); the old trial
  pages `/hero-v7-scroll11` and `/hero-v7-scroll13` go to `/`; missing pages show `404.html`; the
  file types for webp, avif, woff2, wasm and svg; compressed text files; pages checked for a new
  version on every visit.
- `.htaccess` in `assets/`, `hero-v8/`, `hero-v7-reveal2/` (kept a year: their files never change) and
  in `intro/`, `about/` (pictures kept an hour, then refreshed in the background), as `vercel.json` had them.
- `404.html` (from `deploy/hostinger/404.html`): "Page not found", back to home.
- `about/index.html`: a copy of the About page, in case the server adds a slash to `/about` first.

`vercel.json` stays for Vercel and is not used by Hostinger.
