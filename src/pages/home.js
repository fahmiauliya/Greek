// The home page (/): the Greek hero, burning open onto the cards section as you scroll.
import { createCards } from '../sections/cards.js';
import { mountGreekHero } from '../sections/greek-hero.js';

const cards = createCards();
mountGreekHero({ section: cards, wallEnd: 0.93 });
