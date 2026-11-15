// The home page (/): the Greek hero with the intro text on its wall, burning open onto the cards section as
// you scroll.
import { createCards } from '../sections/cards.js';
import { createIntroText } from '../sections/intro-text.js';
import { mountGreekHero } from '../sections/greek-hero.js';

const cards = createCards();
const intro = createIntroText();
mountGreekHero({ section: cards, wallEnd: 0.93, intro });
