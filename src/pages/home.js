// / (the home page; /hero-v7-scroll11 and /hero-v7-scroll13 forward here): the Greek hero (the intro, its text and
// sound), the wall burning from several points at once (src/core/glsl/burn-multi.glsl) and opening onto a dark room of
// project cards (src/sections/project-swap.js) with the game-style nav, whose two tabs swap the cards in place, then
// the contact section's column rising out of the room's darkness under the last card (cta-wall.js; ?cta=1 jumps there).
import { createProjectSwap } from '../sections/project-swap.js';
import { createCtaWall } from '../sections/cta-wall.js';
import { createIntroText } from '../sections/intro-text.js';
import { mountGreekHero } from '../sections/greek-hero.js';
import { createSound } from '../core/sound.js';
import { TEST } from '../core/hero-core.js';

const sound = createSound({ test: TEST });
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
  onIntroStart: (t0) => sound.introStart(t0),
  onTextReveal: () => sound.textReveal(),
});
if (TEST) window.__sound = sound;
