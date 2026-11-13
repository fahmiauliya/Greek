// Section: the cards. Four empty portrait cards fixed behind the hero, and the scroll space that drives the
// hero's burn. The hero sets the section's colour to the wall's own and shows it when the burn opens.
import { TEST } from '../core/hero-core.js';

export function createCards() {
  const style = document.createElement('style');
  style.textContent = `
  #scroll-space { height: 400vh; }
  #next { position: fixed; inset: 0; z-index: 1; display: none; background: rgb(232, 230, 231); align-items: center; justify-content: center; gap: 2vw; }
  #next .card { width: min(calc((80vw - 6vw) / 4), calc(80vh * 0.75)); aspect-ratio: 3 / 4; box-sizing: border-box; border: 1.5px solid #c9c6c0; }
`;
  document.head.appendChild(style);
  history.scrollRestoration = 'manual';
  const scrollSpace = document.createElement('div'); scrollSpace.id = 'scroll-space'; document.body.appendChild(scrollSpace);
  const el = document.createElement('div'); el.id = 'next';
  el.innerHTML = '<div class="card"></div><div class="card"></div><div class="card"></div><div class="card"></div>';
  document.body.appendChild(el);
  return {
    el,
    show(on) { el.style.display = on ? 'flex' : 'none'; },
    setColour(rgb) {                   // the wall's colour; the card lines a little darker
      el.style.background = 'rgb(' + rgb.join(',') + ')';
      const out = rgb.map((v) => Math.round(v * 0.87));
      for (const c of el.querySelectorAll('.card')) c.style.borderColor = 'rgb(' + out.join(',') + ')';
      if (TEST) window.__wallRGB = rgb;
    },
  };
}
