// The site's sound around the pages (fahmi, Nov 26; the sounds themselves: src/core/sound.js):
// - press: the marble tap on the pointerdown of the site's buttons and links (not on a project card: that opens with
//   its own sound), one delegated listener;
// - the sound icon: bottom left, the room loop alone on and off (every other sound always plays), its state kept by
//   sound.js; a speaker with two soft waves while the loop plays, a speaker and one short slash when it is off (and
//   before the first click). It comes in in the text's blotches (blotch-reveal.js) once the page's own text is in
//   (on home: 'hero:text-revealed'), dark ink on the plaster, the wall's light in the dark room.
import { sound } from './sound.js';
import { reveal as blotch, hide as blotchHide } from './blotch-reveal.js';

const PRESS = [
  '#intro .i-copy', '#intro .i-mail', '#intro .i-links a', '#intro .i-me', // the hero's tablet, email line, icons, About word
  '#pd-bar button', '#pd-bar a',                                      // a project's bar: Visit site, x, back
  '#pd .pd-pill', '#pd .ps-visit', '#pd .pd-links a', '#ps-nav button', // in a project page
  '#pcta a', '.gn .gn-tab', '.a-back', '#a-page a', '#snd',            // the contact, the nav tabs, the About page
].join(', ');

const WAVES = '<path d="M10.5 5.6a3.2 3.2 0 0 1 0 4.8M12.6 3.6a6 6 0 0 1 0 8.8" />';
const SLASH = '<path d="M10.8 6.4l3.2 3.2" />';
const glyph = (on) => `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M2.5 6.2h2.2L8 3.5v9L4.7 9.8H2.5z" />${on ? WAVES : SLASH}</svg>`;

export function mountSoundUi({ waitFor = null, dark = () => false } = {}) {
  document.addEventListener('pointerdown', (e) => {
    const t = e.target && e.target.closest && e.target.closest(PRESS);
    if (t && !t.closest('#room .card')) sound.press();
  }, { capture: true, passive: true });

  if (!sound.room) return null;                           // (fahmi, Dec 2: room sound off for now, so no icon: sound.js ROOM_LOOP)

  const style = document.createElement('style');
  style.textContent = `
  #snd { position: fixed; left: 20px; bottom: 20px; z-index: 60; width: 32px; height: 32px; margin: 0; padding: 0; border: 0; border-radius: 50%;
    display: grid; place-items: center; background: transparent; color: rgba(29, 27, 24, 0.72); cursor: pointer; -webkit-tap-highlight-color: transparent;
    transition: background-color .2s ease, color .3s ease; }
  #snd.dark { color: rgba(236, 235, 233, 0.78); }
  #snd:hover { background: rgba(29, 27, 24, 0.07); transition-duration: .12s, .3s; }            /* (sinks a shade: no white, no shadow, no lift) */
  #snd.dark:hover { background: rgba(0, 0, 0, 0.28); }
  #snd:active { background: rgba(29, 27, 24, 0.12); }
  #snd.dark:active { background: rgba(0, 0, 0, 0.4); }
  #snd:focus { outline: none; } #snd:focus-visible { box-shadow: 0 0 0 1.5px currentColor; }
  #snd svg { display: block; }
  #snd[hidden] { display: none; }`;
  document.head.appendChild(style);

  const btn = document.createElement('button');
  btn.id = 'snd'; btn.type = 'button'; btn.setAttribute('aria-label', 'Background sound');
  const sync = (on) => { btn.setAttribute('aria-pressed', on ? 'true' : 'false'); btn.innerHTML = glyph(on); };
  sync(sound.loopOn());
  sound.onLoopChange(sync);
  btn.addEventListener('click', () => sound.toggleLoop());
  document.body.appendChild(btn);

  // the colour of what is under it (checked as the page scrolls or a project page opens and closes)
  let raf = 0;
  const tone = () => { raf = 0; btn.classList.toggle('dark', !!dark()); };
  const later = () => { if (!raf) raf = requestAnimationFrame(tone); };
  addEventListener('scroll', later, { passive: true }); addEventListener('resize', later);
  new MutationObserver(later).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  tone();

  // in once the page's text is: the blotches, no fade
  const show = () => { btn.hidden = false; blotchHide(btn); requestAnimationFrame(() => blotch(btn, 1, () => {}, 0.9)); };
  btn.hidden = true;
  if (waitFor) waitFor(show); else show();
  return btn;
}
