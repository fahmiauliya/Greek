// (fahmi, Dec 15: "make it direct like /Beam") each project page has its own address, /beam, /bifrost … (any case,
// a trailing slash too); the old hash links (#project/selected-01) still open it and are switched to the new address.
// The same names are in index.html's preloader script, deploy/hostinger/.htaccess, vite.config.js and scripts/seo.mjs
// (its title, words and cover for search; keep them in step).
// The ids are src/projects/shell.js's own (PROJECTS[slug].id), for the projects that have a page (hasPage).
export const PROJECT_PATHS = {
  beam: 'selected-01', bifrost: 'selected-02', almanac: 'selected-03', avea: 'selected-04',
  ovid: 'recent-01', floral: 'recent-02',
};
const SLUG_PATH = Object.fromEntries(Object.entries(PROJECT_PATHS).map(([p, s]) => [s, '/' + p]));

// a project's address from its slug (selected-01 -> /beam); null for one without a page of its own
export const pathOf = (slug) => SLUG_PATH[slug] || null;
// the slug the address names: the old #project/<slug>, else /beam (any case, trailing slash); null on other pages
export function slugHere(loc = location) {
  const h = /^#project\/([a-z]+-\d{2})$/.exec(loc.hash || '');   // (an old link wins: it is the newer one on /beam#project/…)
  if (h) return h[1];
  const m = /^\/([a-z]+)\/?$/i.exec(loc.pathname || '');
  return (m && PROJECT_PATHS[m[1].toLowerCase()]) || null;
}
export const isProjectLink = () => !!slugHere();
// the address as written: /Beam/ or #project/selected-01 -> /beam (keeping the query), no new history entry
export function tidyProjectPath() {
  const slug = slugHere(), path = slug && pathOf(slug);
  if (path && (location.pathname !== path || location.hash)) history.replaceState(history.state, '', path + location.search);
}
