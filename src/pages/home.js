// The home page (/): the Greek hero with the intro text on its wall, burning open onto the cards section as
// you scroll. The intro has a quiet appear sound (src/core/sound.js) when the browser lets audio start without a
// click; otherwise it plays silently. None with ?nointro, ?manual or reduced motion (there is no intro then).
import { createCards } from '../sections/cards.js';
import { createIntroText } from '../sections/intro-text.js';
import { mountGreekHero } from '../sections/greek-hero.js';
import { createSound } from '../core/sound.js';
import { TEST } from '../core/hero-core.js';

const sound = createSound({ test: TEST });
const cards = createCards();
const intro = createIntroText();
mountGreekHero({
  section: cards, wallEnd: 0.93, intro,
  onIntroStart: (t0) => sound.introStart(t0),
  onTextReveal: () => sound.textReveal(),
});
if (TEST) window.__sound = sound;
