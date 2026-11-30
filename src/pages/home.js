// / (the home page; /hero-v7-scroll11 and /hero-v7-scroll13 forward here): the Greek hero (the intro, its text and
// sound), the wall burning from several points at once (src/core/glsl/burn-multi.glsl) and opening onto a dark room of
// project cards (src/sections/project-swap.js) with the game-style nav, whose two tabs swap the cards in place, then
// the contact section's column rising out of the room's darkness under the last card (cta-wall.js; ?cta=1 jumps there).
import { createProjectSwap } from '../sections/project-swap.js';
import { createCtaWall } from '../sections/cta-wall.js';
import { createIntroText } from '../sections/intro-text.js';
import { mountGreekHero } from '../sections/greek-hero.js';
import { sound } from '../core/sound.js';
import { TEST } from '../core/hero-core.js';

const room = createProjectSwap();
// the contact section's endless carved wall (src/sections/cta-wall.js), its maps loaded in idle time once the room has arrived
createCtaWall({ section: room.cta.el, bg: room.cta.bg });
// ?cta=1: jump straight to the contact section (once the room's layout has settled)
if (new URLSearchParams(location.search).has('cta')) {
  const go = () => window.scrollTo(0, room.cta.el.getBoundingClientRect().top + window.scrollY);
  addEventListener('load', () => { setTimeout(go, 600); setTimeout(go, 2500); });
}
const intro = createIntroText();
mountGreekHero({
  section: room, intro,                             // (the wall zooms back as it burns, to 94%, the bake's margin; the window
                                                    //  stays full of stone, only the holes open; a dark hole lights nothing)
  onIntroStart: () => sound.wake(),                // (the reveal's start: the room loop where the browser allows it; no sound of its own)
});
// the sound icon (the room loop on and off) and the buttons' tap: loaded in idle time once the page has shown (it
// never holds the page up), in once the hero's text is; dark in the room
const idle = (fn) => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 2500 }) : setTimeout(fn, 800));
idle(() => import('../core/sound-ui.js').then(({ mountSoundUi }) => mountSoundUi({
  waitFor: (show) => { if (window.__heroTextRevealed) show(); else window.addEventListener('hero:text-revealed', show, { once: true }); },
  dark: () => !document.documentElement.classList.contains('pd-open') && window.scrollY > window.innerHeight * 1.5,
})));
if (TEST) window.__sound = sound;
