// Greek hero v7, reveal 5: the reveal4 page (relief, intro reveal, hover; no scroll section) on the shared
// core (src/hero-core.js): lighter maps, a streamed intro, no drawing at rest, and a still image of the
// finished stone when WebGL, a map or the intro fails. The look is the same as hero-v7-reveal4.html.
import { createHero, computeFit, placePoster, V7_MAPS, v7Frame, STILL, POSTER } from '../../src/core/hero-core.js';

const style = document.createElement('style');
style.textContent = `
  html, body { margin: 0; height: 100%; background: #ecebe9 url(${POSTER}) no-repeat; overflow: hidden; }
  canvas { position: fixed; inset: 0; width: 100%; height: 100%; display: block; touch-action: pan-y; }
`;
document.head.appendChild(style);

let still = false;
const hero = createHero({
  maps: V7_MAPS,
  frames: v7Frame,
  page: {
    resize(fit, zoom) { placePoster(fit, still ? 1 : zoom); },
    fail() {                          // the finished stone as the page background
      still = true;
      document.body.style.backgroundImage = 'url(' + STILL + ')';
      placePoster(computeFit(), 1);
      window.addEventListener('resize', () => placePoster(computeFit(), 1));
    },
  },
});
if (hero && !hero.introRunning()) document.body.style.backgroundImage = 'none';
if (hero && (import.meta.env.DEV || new URLSearchParams(location.search).has('manual'))) window.__hero = hero;
