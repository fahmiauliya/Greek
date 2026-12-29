// (Dec 27) The site's words for search engines and AI agents, in one place. Most of them read the HTML as it arrives
// and run no JavaScript, and the wall draws the hero's text in WebGL, so without this the home page was 49
// characters of preloader digits (the Hostinger AI-readiness scan: no <h1>, no JSON-LD, no About or contact link).
// vite.config.js (the seo plugin) uses it for:
//   - #static-content: the page's own words as plain HTML (index.html's <!-- @static-content -->), visually hidden;
//     src/pages/home.js takes it out once the hero's own text (#intro-layer, with the same <h1>) is in
//   - the JSON-LD (<!-- @json-ld --> in index.html and pages/about.html)
//   - a page per project (/beam -> beam.html: its own title, description and canonical), in the build
//   - /sitemap.xml and /llms.txt
//   - (Dec 29) each page's words as Markdown (index.md, about.md, beam.md …), for an agent that asks for it
//     (Accept: text/markdown) at the page's own address: deploy/hostinger/.htaccess, and the dev server
// Edit the words here; a new project with a page also goes in src/core/project-path.js and deploy/hostinger/.htaccess.
// The About page's words are its own HTML (pages/about.html); its Markdown is read from there.

export const SITE = {
  url: 'https://fahmiauliya.com',
  name: 'Fahmi Auliya',
  role: 'Product Designer / Engineer',
  // (the hero's two paragraphs, src/sections/intro-text.js P1 / P2)
  intro: [
    'My work sits somewhere between designing products and building them. I’m Fahmi Auliya, a product designer / engineer working across product design and front-end development.',
    'I work on interfaces, interactions, motion, and use code and Framer to take my designs further.',
  ],
  description: 'I design websites and apps and then build them for real so you get something that actually works. Fahmi Auliya',
  email: 'fahmiauliyarohman@gmail.com',          // (src/sections/intro-text.js INTRO_CONTACT)
  telegram: 'https://t.me/fahmiauliya',
  sameAs: [
    'https://github.com/fahmiauliya',
    'https://www.linkedin.com/in/fahmiauliya/',
    'https://www.threads.com/@fahmiauliyaa',
    'https://dribbble.com/FahmiAuliya',
    'https://t.me/fahmiauliya',
  ],
  // (the About page's Skills)
  skills: ['Product Design', 'Web App Design', 'Mobile App Design', 'Website Design', 'Design Systems', 'Brand Identity',
    'Pitch Deck Design', 'Motion & Interaction', 'MVP Product', 'Design to Code', 'Framer Implementation', 'Frontend Implementation'],
  // the date each page's words last changed (the sitemap's lastmod): update it with the words
  updated: { home: '2026-12-28', about: '2026-12-27' },
};

// The projects with a page of their own (src/core/project-path.js), in the room's order. `what`: one sentence from the
// project's own copy (src/projects/shell.js); `tags`: its category or tags there; `cover`: its card picture in public/projects/.
export const PROJECTS = [
  { path: 'beam', cover: 'selected-01/cover-1480.webp', title: 'Beam', group: 'Selected work', updated: '2026-12-27',
    what: 'Beam is a shared workspace that keeps files and context available across laptops, cloud environments, CI, sandboxes, and AI agents.',
    tags: ['Product UI', 'Design System', 'Website', 'Responsive Design', 'Implementation'] },
  { path: 'bifrost', cover: 'selected-02/cover-1480.webp', title: 'Bifrost', group: 'Selected work', updated: '2026-12-27',
    what: 'Bifrost is an open-source enterprise AI gateway built to help teams run AI workloads with reliability, governance, and scale.',
    tags: ['Website Design', 'Responsive Design', 'Framer Implementation'] },
  { path: 'almanac', cover: 'selected-03/cover-1485.webp', title: 'Almanac Market', group: 'Selected work', updated: '2026-12-27',
    what: 'Almanac is a prediction market where people trade on what happens next, in crypto, sports, finance and politics, with a weekly leaderboard for the sharpest traders.',
    tags: ['Product UI', 'Design System', 'Web App'] },
  { path: 'avea', cover: 'selected-04/cover-1485.webp', title: 'Avea', group: 'Selected work', updated: '2026-12-27',
    what: 'Avea builds the operations layer for robots in the real world, told through a pitch deck, a website and the brand around them.',
    tags: ['Pitch Deck', 'Website', 'VR Design'] },
  { path: 'ovid', cover: 'recent-01/cover-1485.webp', title: 'Ovid', group: 'Recent work', updated: '2026-12-27',
    what: 'Ovid is a data website in a neo-classical style, a visual exploration of my own.',
    tags: ['Neo-classical concept', 'Data website'] },
  { path: 'floral', cover: 'recent-02/cover-1485.webp', title: 'Floral', group: 'Recent work', updated: '2026-12-27',
    what: 'Floral is a performance dashboard for an AI agent, an exploration concept: UI, motion and code all made by me.',
    tags: ['Exploration concept', 'Dashboard', 'Motion'] },
];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const SOCIAL = ['GitHub', 'LinkedIn', 'Threads', 'Dribbble'];
const pageUrl = (p) => SITE.url + (p ? '/' + p.path : '/');
export const projectTitle = (p) => `${p.title} — ${p.tags.slice(0, 3).join(', ')} | ${SITE.name}`;

// ---------------------------------------------------------------- the page's words as HTML
function workList(skip) {
  const groups = [...new Set(PROJECTS.map((p) => p.group))];
  return groups.map((g) => {
    const items = PROJECTS.filter((p) => p.group === g && p !== skip)
      .map((p) => `<li><a href="/${p.path}">${esc(p.title)}</a>: ${esc(p.what)}</li>`).join('');
    return items ? `<h2>${esc(g)}</h2><ul>${items}</ul>` : '';
  }).join('');
}
function contact() {
  const links = SITE.sameAs.slice(0, SOCIAL.length).map((u, i) => `<li><a href="${esc(u)}" rel="me">${SOCIAL[i]}</a></li>`).join('');
  return `<section aria-labelledby="sc-contact"><h2 id="sc-contact">Contact</h2>` +
    `<p>Got an idea? Email <a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a> or message me on <a href="${esc(SITE.telegram)}">Telegram</a>.</p>` +
    `<ul>${links}</ul></section>`;
}
// project: one of PROJECTS for its own page; none for the home page
export function staticContent(project) {
  const head = project
    ? `<h1>${esc(project.title)}</h1><p>${esc(project.what)}</p><p>${esc(project.tags.join(' · '))}</p>` +
      `<p>A project by <a href="/">${esc(SITE.name)}</a>, ${esc(SITE.role)}. <a href="/about">About ${esc(SITE.name)}</a></p>`
    : `<h1>${esc(SITE.name)} — ${esc(SITE.role)}</h1>${SITE.intro.map((t) => `<p>${esc(t)}</p>`).join('')}` +
      `<p><a href="/about">About ${esc(SITE.name)}</a>: experience and skills.</p>`;
  const work = `<section>${workList(project)}</section>`;
  return `<main id="static-content">${head}${work}${contact()}</main>`;
}

// ---------------------------------------------------------------- JSON-LD
const ID = { person: SITE.url + '/#person', site: SITE.url + '/#website' };
const PERSON = { '@type': 'Person', '@id': ID.person, name: SITE.name, jobTitle: SITE.role, url: SITE.url + '/',
  email: 'mailto:' + SITE.email, description: SITE.intro[0], knowsAbout: SITE.skills, sameAs: SITE.sameAs };
const WEBSITE = { '@type': 'WebSite', '@id': ID.site, url: SITE.url + '/', name: SITE.name, inLanguage: 'en', publisher: { '@id': ID.person } };
// page: 'home', 'about', or one of PROJECTS
export function jsonLd(page = 'home') {
  let graph;
  if (page === 'home' || page === 'about') {
    const url = page === 'home' ? SITE.url + '/' : SITE.url + '/about';
    graph = [PERSON, WEBSITE, { '@type': 'ProfilePage', '@id': url + '#page', url, name: page === 'home' ? `${SITE.name} — ${SITE.role}` : `About — ${SITE.name}`,
      inLanguage: 'en', isPartOf: { '@id': ID.site }, mainEntity: { '@id': ID.person }, ...(page === 'about' ? { dateModified: SITE.updated.about } : {}) }];
    if (page === 'home') graph.push({ '@type': 'ItemList', '@id': SITE.url + '/#work', name: 'Work',
      itemListElement: PROJECTS.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: pageUrl(p), name: p.title })) });
  } else {
    const url = pageUrl(page);
    graph = [PERSON, WEBSITE,
      { '@type': 'WebPage', '@id': url + '#page', url, name: projectTitle(page), inLanguage: 'en', isPartOf: { '@id': ID.site },
        mainEntity: { '@id': url + '#work' }, breadcrumb: { '@id': url + '#breadcrumb' } },
      { '@type': 'CreativeWork', '@id': url + '#work', name: page.title, description: page.what, keywords: page.tags.join(', '),
        url, creator: { '@id': ID.person }, image: `${SITE.url}/projects/${page.cover}` },
      { '@type': 'BreadcrumbList', '@id': url + '#breadcrumb', itemListElement: [
        { '@type': 'ListItem', position: 1, name: SITE.name, item: SITE.url + '/' },
        { '@type': 'ListItem', position: 2, name: page.title, item: url }] }];
  }
  // (</ in a string would end the script element early)
  return `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`;
}
// ---------------------------------------------------------------- a project's own page, from the built index.html
export function projectPage(html, p) {
  const title = projectTitle(p), desc = p.what, url = pageUrl(p);
  const swap = (re, to) => { if (!re.test(html)) throw new Error(`seo: ${re} not in index.html`); html = html.replace(re, to); };
  swap(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`);
  swap(/(<meta name="description" content=")[^"]*/, `$1${esc(desc)}`);
  swap(/(<link rel="canonical" href=")[^"]*/, `$1${url}`);
  swap(/(<meta property="og:title" content=")[^"]*/, `$1${esc(title)}`);
  swap(/(<meta property="og:description" content=")[^"]*/, `$1${esc(desc)}`);
  swap(/(<meta property="og:url" content=")[^"]*/, `$1${url}`);
  swap(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, () => jsonLd(p));
  swap(/<main id="static-content">[\s\S]*?<\/main>/, () => staticContent(p));
  return html;
}

// ---------------------------------------------------------------- /sitemap.xml and /llms.txt
export function sitemap() {
  const rows = [[SITE.url + '/', SITE.updated.home], [SITE.url + '/about', SITE.updated.about], ...PROJECTS.map((p) => [pageUrl(p), p.updated])];
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    rows.map(([u, d]) => `  <url><loc>${u}</loc><lastmod>${d}</lastmod></url>`).join('\n') + '\n</urlset>\n';
}
// (llmstxt.org: a title, a one-line summary, then sections of links)
export function llms() {
  const work = (g) => PROJECTS.filter((p) => p.group === g).map((p) => `- [${p.title}](${pageUrl(p)}): ${p.what}`).join('\n');
  return `# ${SITE.name}\n\n> ${SITE.name} is a ${SITE.role.toLowerCase()} working across product design and front-end development: ` +
    `websites, web apps, mobile apps, design systems, motion and Framer, designed and then built.\n\n` +
    SITE.intro.join('\n\n') + '\n\n' +
    `## Pages\n\n- [Home](${SITE.url}/): the hero, the work and how to get in touch\n- [About](${SITE.url}/about): experience and skills\n\n` +
    `Every page above also answers in Markdown when asked for it (Accept: text/markdown).\n\n` +
    [...new Set(PROJECTS.map((p) => p.group))].map((g) => `## ${g}\n\n${work(g)}`).join('\n\n') + '\n\n' +
    `## Contact\n\n- Email: ${SITE.email}\n- Telegram: ${SITE.telegram}\n` +
    SITE.sameAs.slice(0, SOCIAL.length).map((u, i) => `- ${SOCIAL[i]}: ${u}`).join('\n') + '\n';
}

// ---------------------------------------------------------------- (Dec 29) the pages as Markdown
// For an AI agent that asks for it (Accept: text/markdown): the same words as the HTML, without the page around them.
// The home page and the projects' come from staticContent(), the About page's from its own HTML (pages/about.html).
const abs = (u) => (/^[a-z]+:/i.test(u) ? u : SITE.url + u);
const unesc = (s) => s.replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
// (only what these pages use: h1, h2, p, ul / ol, li, a)
function toMarkdown(html) {
  return unesc(html
    .replace(/<a\b[^>]*?href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g, (m, u, t) => `[${t}](${abs(u)})`)
    .replace(/<h1\b[^>]*>/g, '\n\n# ').replace(/<h2\b[^>]*>/g, '\n\n## ')
    .replace(/<li\b[^>]*>/g, '\n- ')
    .replace(/<\/(?:h1|h2|p|ul|ol)>|<p\b[^>]*>/g, '\n\n')
    .replace(/<[^>]+>/g, ''))
    .replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
}
// the About page's words, from its HTML (pages/about.html); a change to its markup that this no longer finds stops the build
function aboutContent(html) {
  const one = (re, what) => { const m = re.exec(html); if (!m) throw new Error(`seo: ${what} not found in pages/about.html`); return m[1].trim(); };
  const all = (re, what) => { const m = [...html.matchAll(re)]; if (!m.length) throw new Error(`seo: ${what} not found in pages/about.html`); return m; };
  const rows = all(/<span class="a-date">([^<]*)<\/span>[\s\S]*?<b>([^<]*)<\/b>(?:<span>([^<]*)<\/span>)?/g, 'the experience')
    .map(([, when, role, where]) => `<li>${when}: ${role}${where ? ', ' + where : ''}</li>`).join('');
  const skills = all(/<ul class="a-sk[^"]*">([\s\S]*?)<\/ul>/g, 'the skills').flatMap((m) => [...m[1].matchAll(/<li\b[^>]*>([^<]*)<\/li>/g)].map((l) => `<li>${l[1]}</li>`)).join('');
  return `<h1>${one(/<h1\b[^>]*>([\s\S]*?)<\/h1>/, 'the <h1>')}</h1>` + one(/<div class="a-text">([\s\S]*?)<\/div>/, 'the about text') +
    `<h2>${one(/<h2 id="a-exp-title"[^>]*>([^<]*)<\/h2>/, 'Experience')}</h2><p>${one(/<p class="a-exp-cap">([^<]*)<\/p>/, 'the experience caption')}</p><ul>${rows}</ul>` +
    `<h2>${one(/<h2 id="a-skills-title"[^>]*>([^<]*)<\/h2>/, 'Skills')}</h2><p>${one(/<p class="a-cap">([^<]*)<\/p>/, 'the skills caption')}</p><ul>${skills}</ul>` +
    `<p><a href="/">Home</a>: the work.</p>` + contact();
}
// page: 'home', 'about' (aboutHtml: pages/about.html), or one of PROJECTS
export function markdown(page, aboutHtml) {
  return toMarkdown(page === 'about' ? aboutContent(aboutHtml) : staticContent(page === 'home' ? undefined : page));
}
// the Markdown files and the page each one belongs to, as the server matches them (deploy/hostinger/.htaccess:
// the address in lowercase, a trailing slash too)
export const MARKDOWN = [['index', /^\/$/, 'home'], ['about', /^\/about\/?$/, 'about'], ...PROJECTS.map((p) => [p.path, new RegExp(`^/${p.path}/?$`), p])];
