// /hero-v7-scroll10: the home page's Greek hero (scroll 9: the intro, its text and sound, the burn), burning open
// onto the projects (src/sections/projects.js): two sections of six cards and the floating nav that drops in
// once the burn has finished.
import { createProjects } from '../sections/projects.js';
import { createIntroText } from '../sections/intro-text.js';
import { mountGreekHero } from '../sections/greek-hero.js';
import { createSound } from '../core/sound.js';
import { TEST } from '../core/hero-core.js';

const sound = createSound({ test: TEST });
const projects = createProjects();
const intro = createIntroText();
mountGreekHero({
  section: projects, wallEnd: 0.93, intro,
  onIntroStart: (t0) => sound.introStart(t0),
  onTextReveal: () => sound.textReveal(),
});
if (TEST) window.__sound = sound;
