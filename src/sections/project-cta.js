// Section part: the call to action at the end of the room's showcase (after the last project card), on the room's
// dark wall (fahmi's reference: a full-screen dark section, a large centred email, a small line near the bottom
// centre, small links in the bottom corners), one full screen tall. Behind the text, .cta-bg holds the background: the
// room's own wall, or (scroll 11) the endless carved wall (cta-wall.js), under a very soft darkening behind the email.
// - The email: large, GFS Neohellenic (the intro text's serif), lowercase, light warm grey. A click copies it and shows
//   "Copied" for a moment. Until the real address is set (CTA_EMAIL_PLACEHOLDER), nothing is written to the clipboard.
// - Links with no address yet are shown but not clickable.
import { INTRO_CONTACT } from './intro-text.js';

export const CTA_EMAIL = INTRO_CONTACT.email || 'hello@fahmiauliya.com';
export const CTA_EMAIL_PLACEHOLDER = !INTRO_CONTACT.email;      // (true until fahmi gives his address)

const LINKS = [
  ['Dribbble', INTRO_CONTACT.dribbble],
  ['GitHub', INTRO_CONTACT.github],
  ['LinkedIn', INTRO_CONTACT.linkedin],
  ['X', INTRO_CONTACT.x],
];

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function createProjectCta({ parent }) {
  const style = document.createElement('style');
  style.textContent = `
  @font-face { font-family: 'GFS Neohellenic'; src: url('/intro/fonts/GFSNeohellenic-Regular.woff2') format('woff2'); font-weight: 400; font-style: normal; font-display: swap; }
  @font-face { font-family: 'Geist'; src: url(/intro/fonts/Geist-Regular.woff2) format('woff2'); font-weight: 400; font-style: normal; font-display: block; }
  #pcta { position: relative; z-index: 1; height: 100vh; height: 100svh; min-height: 520px; box-sizing: border-box; overflow: hidden; color: rgba(232, 228, 222, 0.86); }
  #pcta .cta-bg { position: absolute; inset: 0; z-index: 0; isolation: isolate; pointer-events: none; }     /* the carved wall (cta-wall.js), when a page gives one */
  #pcta .cta-bg canvas { z-index: 0 !important; }
  #pcta > :not(.cta-bg) { z-index: 1; }
  /* a very soft darkening under the centre text, so the email reads over the carving: no visible edge */
  #pcta .cta-bg::after { content: ''; position: absolute; inset: 0; z-index: 1; pointer-events: none;
    background: radial-gradient(ellipse 46% 30% at 50% 50%, rgba(8, 7, 6, 0.55), rgba(8, 7, 6, 0.28) 55%, rgba(8, 7, 6, 0) 100%); }
  #pcta .cta-mail { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); margin: 0; padding: 0.2em 0.3em; border: 0;
    background: none; color: inherit; cursor: pointer; font: 400 clamp(30px, 3.3vw, 72px)/1.1 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif;
    text-transform: lowercase; letter-spacing: 0.01em; white-space: nowrap; -webkit-tap-highlight-color: transparent; transition: color .25s; }
  #pcta .cta-mail:hover, #pcta .cta-mail:focus-visible { color: rgba(244, 241, 236, 1); outline: none; }
  #pcta .cta-copied { position: absolute; left: 50%; top: calc(50% + clamp(30px, 3.3vw, 72px) * 0.75 + 14px); transform: translateX(-50%);
    font: 400 12px/1 'Geist', system-ui, sans-serif; letter-spacing: 0.06em; color: rgba(232, 228, 222, 0.5); opacity: 0; transition: opacity .3s; pointer-events: none; }
  #pcta .cta-copied.on { opacity: 1; }
  #pcta .cta-small { font: 400 12px/1.5 'Geist', system-ui, sans-serif; letter-spacing: 0.02em; color: rgba(232, 228, 222, 0.5); }
  #pcta .cta-where { position: absolute; left: 50%; bottom: 40px; transform: translateX(-50%); text-align: center; margin: 0; }
  #pcta .cta-copy { position: absolute; left: 40px; bottom: 40px; margin: 0; }
  #pcta .cta-links { position: absolute; right: 40px; bottom: 40px; display: flex; gap: 20px; margin: 0; }
  #pcta .cta-links a { color: inherit; text-decoration: none; }
  #pcta .cta-links a[href]:hover, #pcta .cta-links a[href]:focus-visible { color: rgba(244, 241, 236, 0.95); outline: none; }
  #pcta .cta-links a:not([href]) { cursor: default; }
  @media (max-width: 699px) {
    #pcta .cta-mail { font-size: clamp(22px, 7vw, 34px); }
    #pcta .cta-where { bottom: 88px; }
    #pcta .cta-copy { left: 16px; bottom: 24px; }
    #pcta .cta-links { right: 16px; bottom: 24px; gap: 14px; }
  }`;
  document.head.appendChild(style);

  const el = document.createElement('section');
  el.id = 'pcta'; el.setAttribute('aria-label', 'Contact');
  el.innerHTML = `
    <div class="cta-bg" aria-hidden="true"></div>
    <button type="button" class="cta-mail" aria-label="Copy the email address ${esc(CTA_EMAIL)}">${esc(CTA_EMAIL)}</button>
    <span class="cta-copied" role="status" aria-live="polite"></span>
    <p class="cta-small cta-where">Bali, Indonesia<br>Open to new projects</p>
    <p class="cta-small cta-copy">© 2026 Fahmi Auliya</p>
    <p class="cta-small cta-links">${LINKS.map(([name, url]) => url
      ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${name}</a>`
      : `<a aria-disabled="true">${name}</a>`).join('')}</p>`;
  parent.appendChild(el);

  const copied = el.querySelector('.cta-copied');
  let timer = 0;
  el.querySelector('.cta-mail').addEventListener('click', async () => {
    if (!CTA_EMAIL_PLACEHOLDER) { try { await navigator.clipboard.writeText(CTA_EMAIL); } catch (e) { return; } }
    copied.textContent = 'Copied'; copied.classList.add('on');
    clearTimeout(timer); timer = setTimeout(() => copied.classList.remove('on'), 1600);
  });
  return { el, bg: el.querySelector('.cta-bg') };
}
