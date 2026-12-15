// The hero first: downloads that are not the hero's (the project covers, the room's stone, the contact section's
// pictures) wait until the live stone is on screen or the still image shows (greek-hero.js opens it), the visitor
// scrolls a window down toward the room, or a project link opened the page; then they start as before.
import { isProjectLink } from './project-path.js';
let open = null;
export const heroGate = new Promise((r) => { open = r; });
export function openHeroGate() {
  if (!open) return;
  const go = open; open = null;
  document.documentElement.classList.add('hero-in');   // (CSS pictures held back with html:not(.hero-in))
  go();
}
const near = () => { if (window.scrollY >= window.innerHeight) { window.removeEventListener('scroll', near); openHeroGate(); } };
window.addEventListener('scroll', near, { passive: true });
near();
if (isProjectLink()) openHeroGate();
