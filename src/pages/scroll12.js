// /hero-v7-scroll12: scroll 11 (the Greek hero burning open onto the dark room of project cards with the game-style
// nav), with the room's two ruined columns hidden in the wall: at rest the room is just the dark wall
// (public/room-v5/wall-cracks.jpg); near the cursor a column's relief rises out of it and, a moment later and closer in, the
// grey-metal hover comes (src/sections/room-columns-reveal.js).
//
// project-swap.js makes scroll 11's columns (room-columns.js) itself and drives them through its `columns` object
// (load, show, reset, pause, relayout, state), looked up at call time; so here that object is pointed at the reveal's columns instead,
// and scroll 11's own are never loaded (their canvas is taken out; their listeners stay idle without maps).
import { createProjectSwap } from '../sections/project-swap.js';
import { createRoomColumnsReveal } from '../sections/room-columns-reveal.js';
import { createIntroText } from '../sections/intro-text.js';
import { mountGreekHero } from '../sections/greek-hero.js';
import { createSound } from '../core/sound.js';
import { TEST } from '../core/hero-core.js';

const sound = createSound({ test: TEST });
const room = createProjectSwap();
{
  const old = room.columns;
  old.canvas.remove();
  const reveal = createRoomColumnsReveal({ room: room.el, cards: room.el.querySelector('#room-panel'),
    home: () => room.el.classList.contains('strip-on') });   // as project-swap.js gives scroll 11's
  for (const k of ['load', 'show', 'reset', 'pause', 'relayout']) old[k] = (...a) => reveal[k](...a);
  Object.defineProperty(old, 'state', { get: () => reveal.state });   // (project-swap's loadStrip waits on it)
  room.columns = reveal;
  // the rest wall: the wall-only bake with its cracks (public/room-v5/wall-cracks.jpg) in place of scroll 11's
  // wall.jpg, at the same scale and place; it takes over once it has loaded (until then wall.jpg or the plain colour)
  const setColour = room.setColour;
  room.setColour = (rgb) => {
    setColour(rgb);
    const img = new Image();
    img.onload = () => {
      const st = document.createElement('style');
      st.textContent = '#room { background-image: url(/room-v5/wall-cracks.jpg) !important; }';
      document.head.appendChild(st);
    };
    img.src = '/room-v5/wall-cracks.jpg';
  };
}
const intro = createIntroText();
mountGreekHero({
  section: room, intro, cornerSparkles: false,
  wallEnd: 0.94, wallEdge: 'stone', holeLight: 0,   // as scroll 11
  onIntroStart: (t0) => sound.introStart(t0),
  onTextReveal: () => sound.textReveal(),
});
if (TEST) window.__sound = sound;
