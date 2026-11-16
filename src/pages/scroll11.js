// /hero-v7-scroll11: the home page's Greek hero (scroll 9: the intro, its text and sound, the burn), without the
// burn's lingering corner sparkles, burning open onto a dark room of project cards (src/sections/project-swap.js)
// with the game-style nav, whose two tabs swap the cards in place.
import { createProjectSwap } from '../sections/project-swap.js';
import { createIntroText } from '../sections/intro-text.js';
import { mountGreekHero } from '../sections/greek-hero.js';
import { createSound } from '../core/sound.js';
import { TEST } from '../core/hero-core.js';

const sound = createSound({ test: TEST });
const room = createProjectSwap();
const intro = createIntroText();
mountGreekHero({
  section: room, intro, cornerSparkles: false,
  wallEnd: 0.94, wallEdge: 'stone', holeLight: 0,   // the wall zooms back as it burns (to 94%, the bake's margin), the
                                                    // window stays full of stone: only the middle opens; a dark hole lights nothing
  onIntroStart: (t0) => sound.introStart(t0),
  onTextReveal: () => sound.textReveal(),
});
if (TEST) window.__sound = sound;
