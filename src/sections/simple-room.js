// The simple phone version of the room (fahmi, Dec 4 10:19 WIB: "oke go, and publish the separated link so I can check
// directly at my phone"): only with ?simple on a phone (touch, under 700 px). The hero and its burn stay as they are; what
// the burn opens onto is plain HTML instead of the room's WebGL: the Selected projects one under another on the room's
// dark stone (a still picture, CSS), each its cover, its lines and its tags, 120 px apart, the page's own scroll and
// nothing redrawn per frame. A tap opens the project page (project-detail.js, shown at once). Recent Work: its stills,
// one a row, opening full screen (visual-zoom.js) as before. The Selected / Recent tabs: a small bar floating at the
// bottom, gone while the contact section is on screen. The contact section follows the last project on the same stone,
// its carved wall a still picture with a soft light passing over it (project-cta.js, still). One WebGL context on the
// page: the hero's.
// The same face to greek-hero.js as project-swap.js: show(on), progress(p), setColour(), and cta for home.js.
import { createProjectDetail } from './project-detail.js';
import { openPicture } from './visual-zoom.js';
import { projectInfo, hasPage, RECENT_COUNT } from '../projects/shell.js';
import { REDUCED_MOTION, heroScreens } from '../core/hero-core.js';

const SETS = [['selected', 'Selected Project', 'selected-project'], ['recent', 'Recent Work', 'recent-work']];
const COUNT = { selected: 4, recent: RECENT_COUNT };
const ROOM_STONE = '/room-v5/wall.jpg';
const GAP = 120;                                       // px between two projects (fahmi's brief: ~120)

export const simpleWanted = () => new URLSearchParams(location.search).has('simple')
  && !!(window.matchMedia && window.matchMedia('(hover: none)').matches) && window.innerWidth < 700;

export function createSimpleRoom() {
  const style = document.createElement('style');
  style.textContent = `
  @font-face { font-family: 'Geist'; src: url(/intro/fonts/Geist-Regular.woff2) format('woff2'); font-weight: 400; font-style: normal; font-display: block; }
  :root, html body { overflow-x: clip; }
  #sr-track { position: relative; z-index: 1; visibility: hidden; }
  #sr-track.on { visibility: visible; }
  #sr { position: sticky; top: 0; color: rgba(232, 228, 222, 0.88);
    background: linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url(${ROOM_STONE}) repeat center top / auto 100vh, #1d1b18; }
  #sr-dim { position: absolute; inset: 0; z-index: 2; pointer-events: none; background: #000; opacity: 0; }   /* (the burn: the first project grey, brightening to full) */
  #sr-list { padding: var(--sr-top, 25vh) 16px ${GAP}px; }
  #sr-list .set[hidden] { display: none; }
  #sr .p { display: block; color: inherit; text-decoration: none; -webkit-tap-highlight-color: transparent; }
  #sr .p + .p { margin-top: ${GAP}px; }
  #sr .p .pic { display: block; width: 100%; aspect-ratio: 2.08 / 1.2; object-fit: cover; background: #121110; }
  #sr .p .desc { margin: 18px 0 0; font: 400 16px/1.4 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif; letter-spacing: 0.02em; color: rgba(255, 255, 255, 0.88); }
  #sr .p .tags { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 16px; }
  #sr .p .tag { padding: 0 4px; font: 400 12px/14px 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif; letter-spacing: 0.01em; text-transform: uppercase; white-space: nowrap; color: rgba(255, 255, 255, 0.64); background: rgba(0, 0, 0, 0.4); }
  #sr .r .lab { display: flex; flex-direction: column; margin-bottom: 12px; font-family: 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif; text-transform: uppercase; }
  #sr .r .name { font-size: 16px; line-height: 19.2px; letter-spacing: 0.01em; color: rgba(232, 228, 222, 0.88); }
  #sr .r .cr { display: flex; justify-content: space-between; margin-top: 2px; font-size: 12px; line-height: 16.8px; letter-spacing: 0.04em; color: rgba(232, 228, 222, 0.56); }
  #sr .r .pic { aspect-ratio: 343 / 300; }
  #sr .r.soon { opacity: 0.6; }
  #sr-tabs { position: fixed; left: 50%; bottom: calc(16px + env(safe-area-inset-bottom, 0px)); z-index: 30; transform: translate(-50%, 0); display: flex; gap: 2px; padding: 4px;
    border-radius: 999px; background: rgba(18, 17, 16, 0.88); border: 1px solid rgba(255, 255, 255, 0.1); box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
    transition: opacity .3s ease, transform .3s ease; }
  #sr-tabs.off { opacity: 0; transform: translate(-50%, 12px); pointer-events: none; }
  #sr-tabs button { appearance: none; border: 0; margin: 0; padding: 10px 14px; white-space: nowrap; border-radius: 999px; background: transparent; color: rgba(232, 228, 222, 0.56);
    font: 400 13px/1 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif; letter-spacing: 0.06em; text-transform: uppercase; -webkit-tap-highlight-color: transparent; }
  #sr-tabs button[aria-selected="true"] { background: rgba(232, 228, 222, 0.12); color: rgba(255, 255, 255, 0.92); }
  `;
  document.head.appendChild(style);
  history.scrollRestoration = 'manual';

  const slugOf = (key, n) => `${key}-${String(n).padStart(2, '0')}`;
  let covers = {};
  const coverSrc = (slug) => {
    const v = covers[slug]; if (!Array.isArray(v)) return `/projects/${slug}/cover.webp`;
    const need = (window.innerWidth - 32) * Math.min(window.devicePixelRatio || 1, 2);
    return `/projects/${slug}/cover-${v.find((w) => w >= need * 0.95) || v[v.length - 1]}.webp`;
  };
  const selected = () => Array.from({ length: COUNT.selected }, (_, k) => {
    const slug = slugOf('selected', k + 1), info = projectInfo(slug) || {}, pv = info.preview;
    const body = pv ? `<p class="desc">${pv.text.replace(/\n/g, ' ')}</p><span class="tags">${pv.tags.map((t) => `<span class="tag">${t}</span>`).join('')}</span>` : `<p class="desc">${info.title || ''}</p>`;
    const tag = hasPage(slug) ? `a href="#project/${slug}"` : 'div';
    return `<${tag} class="p s" data-slug="${slug}"><img class="pic" data-slug="${slug}" alt="${info.title || ''}" decoding="async"${k ? ' loading="lazy"' : ''}>${body}</${tag.split(' ')[0]}>`;
  }).join('');
  const recent = () => Array.from({ length: COUNT.recent }, (_, k) => {
    const slug = slugOf('recent', k + 1), info = projectInfo(slug) || {};
    return `<div class="p r${info.soon ? ' soon' : ''}" data-slug="${slug}"${info.soon ? '' : ' role="button" tabindex="0" aria-haspopup="dialog"'}><span class="lab"><span class="name">${info.title || ''}</span>`
      + `<span class="cr"><span>${info.category || ''}</span><span>${info.soon ? '(soon)' : info.no || ''}</span></span></span>`
      + `<img class="pic" data-slug="${info.soon ? 'recent-soon' : slug}" alt="${info.title || ''}" decoding="async" loading="lazy"></div>`;
  }).join('');

  const track = document.createElement('div'); track.id = 'sr-track';
  track.innerHTML = `<div id="sr"><div id="sr-dim"></div><div id="sr-list">`
    + `<div class="set set-selected" data-key="selected">${selected()}</div><div class="set set-recent" data-key="recent" hidden>${recent()}</div>`
    + `</div><div class="cta-host"></div></div><div id="sr-spacer"></div>`;
  document.body.appendChild(track);
  const room = track.querySelector('#sr'), list = track.querySelector('#sr-list'), dim = track.querySelector('#sr-dim');
  const spacer = track.querySelector('#sr-spacer'), ctaHost = track.querySelector('.cta-host');
  const burnEnd = () => heroScreens() * window.innerHeight;

  // the pictures: the cover list first (its widths), then each <img> its source
  fetch('/projects/covers.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({})).then((j) => {
    covers = j || {};
    for (const im of track.querySelectorAll('img.pic')) im.src = coverSrc(im.dataset.slug);
  });

  // the first project in the window's middle when the burn ends (as the room's), the spacer the burn's scroll
  const fit = () => {
    const w = window.innerWidth - 32, h = Math.round(w / 2.08 * 1.2);
    list.style.setProperty('--sr-top', Math.max(24, Math.round((window.innerHeight - h) / 2)) + 'px');
    spacer.style.height = burnEnd() + 'px';
  };
  fit(); window.addEventListener('resize', fit);

  // the project page (shown at once), the Recent stills full screen
  const detail = createProjectDetail({
    sets: SETS, count: (key) => COUNT[key], wall: ROOM_STONE, reducedMotion: REDUCED_MOTION,
    onOpen: () => {}, onClose: () => { if (window.scrollY < burnEnd() - 1) window.scrollTo(0, burnEnd()); },
  });
  list.addEventListener('click', (e) => {
    const a = e.target.closest('a.p.s'); if (a && !(e.metaKey || e.ctrlKey || e.shiftKey)) {
      e.preventDefault(); const [key, n] = a.dataset.slug.split('-'); detail.show(detail.project(key, +n)); return;
    }
    const r = e.target.closest('.p.r'); if (!r || r.classList.contains('soon')) return;
    const im = r.querySelector('img.pic'), info = projectInfo(r.dataset.slug);
    openPicture({ el: im, src: `/projects/${r.dataset.slug}/cover.webp`, alt: info ? info.title : '', hide: (on) => { im.style.visibility = on ? 'hidden' : ''; } });
  });

  // the tabs: a small bar at the bottom, once the room is in and until the contact section shows
  const tabs = document.createElement('div'); tabs.id = 'sr-tabs'; tabs.className = 'off'; tabs.setAttribute('role', 'tablist');
  tabs.innerHTML = SETS.map(([key, label], i) => `<button type="button" role="tab" data-key="${key}" aria-selected="${i ? 'false' : 'true'}">${label}</button>`).join('');
  document.body.appendChild(tabs);
  let active = 'selected', ctaOn = false;
  tabs.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.dataset.key === active) return;
    active = b.dataset.key;
    for (const x of tabs.children) x.setAttribute('aria-selected', String(x === b));
    for (const s of list.children) s.hidden = s.dataset.key !== active;
    window.scrollTo(0, burnEnd());
  });
  const tabsShow = () => tabs.classList.toggle('off', ctaOn || window.scrollY < burnEnd() - 2);
  window.addEventListener('scroll', tabsShow, { passive: true });

  // the contact section after the last project: its code once it is near (home.js), its wall a still picture
  let ctaAsked = null;
  const cta = {
    el: ctaHost, bg: null,
    load() {
      if (!ctaAsked) ctaAsked = import('./project-cta.js').then(({ createProjectCta }) => {
        const c = createProjectCta({ parent: ctaHost, still: true });
        cta.el = c.el; cta.bg = c.bg;
        new IntersectionObserver((es) => { ctaOn = es.some((x) => x.isIntersecting); tabsShow(); }).observe(c.el);
      }).catch((e) => console.warn('contact section:', e));
      return ctaAsked;
    },
  };

  // the burn: the first project grey under it, full as it ends (as the room's cards: project-list.js burnFade on phones)
  let lastDim = -1;
  return {
    el: room, cta, detail,
    show(on) { track.classList.toggle('on', on); },
    progress(p) {
      const t = Math.min(Math.max(p / 0.8, 0), 1), d = Math.round((1 - t * t * (3 - 2 * t)) * 0.6 * 100) / 100;
      if (d !== lastDim) { lastDim = d; dim.style.opacity = d; }
      tabsShow();
    },
    setColour() {},
  };
}
