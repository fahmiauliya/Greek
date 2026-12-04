// Section part: the call to action at the end of the room's showcase (after the last project card), one full screen tall,
// on the contact section's column (cta-balloon-wall.js draws it into .cta-bg).
// (fahmi, Dec 2 11:07 WIB: "im already improve it, i feel this more better, let's try implement it", his frame 760:16397,
// page Website · Home) the layout now: one group in the middle of the screen (125 px tall, centred both ways): the carved
// Φ and his sentence, his four links as icons 24 px under it (under the sentence's first letter); 160 px on, the Let's
// Talk stone, 234 wide (the same stone stretched across, as Figma scales it), LET'S TALK in its middle (no Telegram
// label), and the email line centred 15 px under it. The top line (Product designer) and the foot (the copyright) are
// gone. Appear: the Φ and the sentence, the stone 0.1 s later, the links and the email line 0.2 s later. Under 1024 px
// the stone and the email line go under the sentence. The notes below describe the Dec 1 layout (v3), for its history.
// (fahmi, Dec 1 21:42 WIB: "go update the CTA to the code") the layout of his Figma frame "CTA · your combine v3 · email
// copy line" (Portfolio v1.0, page Website · Home, 726:660), measured at 1440 x 900:
// - the row in the middle, 40 px in from the sides, its top at 416 of 900: on the left the carved Φ (the Greek F, for
//   Fahmi: drawn from the Figma glyph, the site's GFS Neohellenic file has no Greek letters) and his sentence, GFS
//   Neohellenic 24/32 in two lines (518 px); on the right the Let's Talk stone (352 x 38) to his Telegram: a raised stone
//   block in a slot cut into the wall, made as the nav's v5 stone (game-nav.js: the same looks and grain; its own paths,
//   Figma set 719:659), LET'S TALK left and TELEGRAM ↗ right. Hover: the stone dimmer (the nav's hover look); press: pushed
//   into the slot. Cross-fades (0.16 s), nothing moves.
// - the top line: "Product designer" left; right, the home page's email line (Figma set 726:659): "Prefer email? Copy
//   here" and a copy icon. A click copies his address (never shown) and only the action changes, "Copied" and a check,
//   for 1.6 s; the question never moves.
// - the foot: the copyright left, his four links as icons right (Figma Social icon set 478:51, Rest).
// - a soft vignette on the wall's edges (no darkening behind the text).
// - Appear: the page's blotch reveal (core/blotch-reveal.js) once the row's middle reaches 60% of the window: the Φ and
//   the sentence, the stone 0.1 s later, the top line and the foot 0.2 s later; backwards when scrolled back up.
//   (Dec 1 22:34 WIB, rec 22.19.37 Immersive Garden's footer; 23:14 "the section transform not smooth") the arrival, one
//   point (the section's top ARRIVE of the window up), timed, so a slow scroll and a fast flick look the same: the page
//   behind goes black (.cta-dark, a 0.6 s fade), the content comes in CONTENT_DELAY later, and WALL_AFTER after that the
//   section sends 'cta:wall' 1 (the column's wall comes in at several places: cta-balloon-wall.js). Leaving (23:49 rec
//   23.48.44 "when it leaves it bad": the lit wall slid down under the black, a hard edge): as soon as he scrolls UP
//   by UP of the window from where it went deepest, the content and the wall go out (the whole screen one black), and
//   the black lifts once its top is back below LEAVE. It follows his direction (back DOWN by DOWN = in again), so no
//   flicker at a point. The home page and /about.
//   (Dec 2 00:01, rec 23.59.44 "you still make it dynamic scroll... like my reference it stay at that section to run the
//   animation and then go to the top section": in the ref the flowers are fixed to the screen, only the text scrolls) the
//   wall (.cta-bg) is pinned to the screen (#pcta.pin; not with reduced motion): the text scrolls away and fades, the
//   wall fades out where it stands, never sliding.
// Under 1024 px the stone goes under the sentence; phones (under 700 px): 24 px sides, the sentence 20/28 in its natural
// wrap, the stone as wide as fits, the top line 24 px down, the foot on its dark strip (clear of the sound icon).
// The nav is not over this section: its top edge pushes the nav up and off (project-swap.js).
// The layout before this one (eyebrow, 40 px headline, stone tablet with the F medallion): tmp/bk-0112-cta/.
import { INTRO_CONTACT, TALK_URL } from './intro-text.js';
import { hide, show, rowTo, setMask, HIDE, blotchAt, blotchInk } from '../core/blotch-reveal.js';
import { fx5, grain5, lg5, rg5, LOOKS5, K5, W5 } from './game-nav.js';

export const CTA_EMAIL = INTRO_CONTACT.email;                   // (fahmi's own address, Nov 30)
export const CTA_EMAIL_PLACEHOLDER = !INTRO_CONTACT.email;      // (false now: kept for anything that still reads it)
const TITLE = ['Have something to design, build or bring to life?', 'I’d love to hear what you’re working on'];   // (fahmi, Dec 2 11:40 WIB: his pick, option I; from his new About text)
const MAIL = { ask: 'Prefer email?', act: 'Copy here', done: 'Copied', hold: 1600 };
const ARRIVE = 0.45, LEAVE = 0.5;                               // the section's top, x the window: arrived at/above; black lifts below
const UP = 0.06, DOWN = 0.05;                                   // x the window: back up this far = out (0.15 left a lit band under the black); back down this far = in again
const CONTENT_DELAY = 300, WALL_AFTER = 300;                    // ms: the content after the black starts; the wall after the content
const DARK_WAIT = 300;                                          // ms: the black lifts no sooner than this after the wall starts out

const LINKS = [
  ['Dribbble', INTRO_CONTACT.dribbble],
  ['GitHub', INTRO_CONTACT.github],
  ['LinkedIn', INTRO_CONTACT.linkedin],
  ['Threads', INTRO_CONTACT.threads],
];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// ---- the Figma vectors (CSS px): [x, y, path, fill rule] in each icon's 29 x 33 cell (the Social icon set's frame)
const ICONS = {
  Dribbble: [
    [8.38, 10.38, 'M0 6.12C0 2.74 2.74 0 6.13 0C9.51 0 12.25 2.75 12.25 6.13C12.25 9.51 9.51 12.25 6.13 12.25L5.63 12.25L5.63 12.23C2.48 11.97 0 9.34 0 6.12ZM6.28 11.25C9.04 11.17 11.26 8.91 11.26 6.13C11.26 3.29 8.96 0.99 6.13 0.99C3.29 0.99 0.99 3.29 0.99 6.12C0.99 8.96 3.29 11.25 6.13 11.25L6.28 11.25Z', 'evenodd'],
    [8.7, 12.07, 'M4.92 2.31C6.41 2.04 7.8 1.2 8.75 0L9.52 0.62C8.43 2 6.83 2.97 5.09 3.29C4.22 3.44 3.33 3.45 2.46 3.29C1.59 3.13 0.76 2.82 0 2.37L0.51 1.52C1.16 1.91 1.89 2.18 2.64 2.31L2.64 2.31L2.64 2.31C3.39 2.45 4.16 2.45 4.92 2.31Z', 'evenodd'],
    [10.96, 15.58, 'M0 5.96C0.85 1.63 5.26-0.76 8.87 0.22L8.61 1.18C5.54 0.34 1.71 2.4 0.98 6.15L0 5.96Z', 'evenodd'],
    [11.31, 11.01, 'M0.21 1.01L0 0.94L0.32 0L0.8 0.16L1.3 0.36L1.67 0.54L2.29 0.9L2.87 1.31C3.42 1.73 3.91 2.22 4.33 2.76C4.79 3.37 5.15 4.05 5.4 4.77C6.16 6.86 5.94 9.29 4.75 11.21L3.91 10.68C4.93 9.03 5.12 6.92 4.47 5.1C4.25 4.48 3.94 3.89 3.54 3.36C3.17 2.89 2.75 2.47 2.28 2.11L1.76 1.74L1.24 1.43L0.87 1.25C0.78 1.21 0.66 1.17 0.45 1.09L0.21 1.01Z', 'evenodd'],
  ],
  GitHub: [
    [8.25, 9.94, 'M5.29 8.85C3.68 8.66 2.54 7.5 2.54 6C2.54 5.39 2.76 4.73 3.13 4.29C2.97 3.88 2.99 3.03 3.18 2.67C3.66 2.61 4.32 2.87 4.71 3.22C5.18 3.08 5.67 3 6.26 3C6.86 3 7.35 3.08 7.79 3.21C8.17 2.87 8.84 2.61 9.33 2.67C9.5 3 9.53 3.86 9.37 4.27C9.76 4.74 9.97 5.36 9.97 6C9.97 7.5 8.83 8.63 7.19 8.84C7.61 9.11 7.89 9.7 7.89 10.37L7.89 11.64C7.89 12 8.19 12.21 8.56 12.07C10.77 11.22 12.51 9.01 12.51 6.28C12.51 2.82 9.7 0 6.24 0C2.78 0 0 2.82 0 6.28C0 8.99 1.72 11.24 4.04 12.08C4.37 12.2 4.69 11.98 4.69 11.65L4.69 10.67C4.52 10.75 4.3 10.8 4.1 10.8C3.3 10.8 2.82 10.36 2.48 9.54C2.34 9.21 2.2 9.01 1.92 8.98C1.77 8.96 1.72 8.9 1.72 8.83C1.72 8.68 1.97 8.57 2.21 8.57C2.56 8.57 2.87 8.79 3.19 9.24C3.43 9.6 3.69 9.76 3.99 9.76C4.3 9.76 4.49 9.65 4.77 9.37C4.98 9.16 5.14 8.98 5.29 8.85Z', 'nonzero'],
  ],
  LinkedIn: [
    [7.26, 10.89, 'M9.71 9.61L8.02 9.61L8.02 6.99C8.02 6.37 8.01 5.57 7.14 5.57C6.26 5.57 6.13 6.25 6.13 6.95L6.13 9.61L4.44 9.61L4.44 4.23L6.06 4.23L6.06 4.96L6.08 4.96C6.25 4.69 6.48 4.46 6.76 4.31C7.04 4.16 7.36 4.08 7.68 4.1C9.39 4.1 9.71 5.21 9.71 6.66L9.71 9.61ZM2.54 3.49C2.34 3.49 2.15 3.44 1.99 3.33C1.83 3.22 1.7 3.07 1.63 2.89C1.56 2.72 1.54 2.52 1.57 2.33C1.61 2.15 1.7 1.97 1.84 1.84C1.98 1.7 2.15 1.61 2.34 1.57C2.53 1.53 2.73 1.55 2.91 1.63C3.09 1.7 3.24 1.82 3.35 1.98C3.46 2.14 3.51 2.33 3.51 2.52C3.51 2.65 3.49 2.78 3.44 2.89C3.39 3.01 3.32 3.12 3.23 3.21C3.14 3.3 3.03 3.37 2.91 3.42C2.79 3.47 2.66 3.49 2.54 3.49ZM3.38 9.61L1.69 9.61L1.69 4.23L3.38 4.23L3.38 9.61ZM10.55 0L0.84 0C0.62 0 0.41 0.08 0.25 0.24C0.09 0.39 0 0.6 0 0.81L0 10.47C0 10.69 0.09 10.89 0.25 11.05C0.41 11.2 0.62 11.28 0.84 11.28L10.55 11.28C10.77 11.28 10.98 11.2 11.14 11.05C11.3 10.89 11.39 10.69 11.39 10.47L11.39 0.81C11.39 0.59 11.3 0.39 11.14 0.23C10.98 0.08 10.77 0 10.55 0Z', 'nonzero'],
  ],
  Threads: [
    [9.02, 9.75, 'M5.58 12.5L5.58 12.5C3.71 12.49 2.28 11.87 1.31 10.67C0.46 9.6 0.01 8.12 0 6.26L0 6.25C0.02 4.38 0.46 2.9 1.32 1.83C2.28 0.63 3.71 0.01 5.58 0L5.58 0C7.01 0.01 8.21 0.38 9.14 1.09C10.01 1.76 10.63 2.72 10.97 3.94L9.9 4.24C9.33 2.17 7.87 1.12 5.58 1.1C4.06 1.12 2.92 1.59 2.17 2.52C1.48 3.39 1.12 4.64 1.1 6.25C1.12 7.86 1.48 9.11 2.17 9.98C2.92 10.91 4.07 11.39 5.58 11.4C6.95 11.39 7.85 11.07 8.6 10.33C9.46 9.49 9.44 8.46 9.17 7.83C9.01 7.46 8.71 7.16 8.32 6.92C8.22 7.63 7.99 8.19 7.65 8.62C7.19 9.2 6.53 9.51 5.71 9.56C5.08 9.59 4.48 9.44 4.01 9.14C3.46 8.78 3.13 8.23 3.1 7.6C3.06 6.98 3.31 6.41 3.79 5.99C4.25 5.6 4.89 5.36 5.66 5.32C6.18 5.29 6.71 5.31 7.23 5.39C7.16 5.01 7.03 4.7 6.84 4.48C6.57 4.17 6.16 4.02 5.61 4.01L5.59 4.01C5.15 4.01 4.56 4.13 4.18 4.7L3.26 4.09C3.77 3.33 4.6 2.91 5.59 2.91L5.62 2.91C7.28 2.92 8.27 3.94 8.37 5.72C8.43 5.74 8.48 5.77 8.54 5.79C9.31 6.16 9.88 6.71 10.18 7.39C10.6 8.34 10.63 9.89 9.37 11.12C8.41 12.06 7.24 12.49 5.58 12.5L5.58 12.5ZM6.1 6.41C5.98 6.41 5.85 6.42 5.72 6.42C4.76 6.48 4.17 6.92 4.2 7.54C4.23 8.19 4.96 8.5 5.65 8.46C6.29 8.42 7.12 8.18 7.26 6.53C6.88 6.45 6.49 6.41 6.1 6.41Z', 'nonzero'],
  ],
};
const iconSvg = (name) => `<svg width="29" height="33" viewBox="0 0 29 33" fill="currentColor" aria-hidden="true" focusable="false">` +
  ICONS[name].map(([x, y, d, rule]) => `<path transform="translate(${x} ${y})" fill-rule="${rule}" d="${d}"/>`).join('') + '</svg>';

// the email line's icons (Figma 556:813 / 556:819, 10 x 10, 0.9 strokes), in the text's colour
const COPY_ICON = '<svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true" focusable="false"><g stroke="currentColor" stroke-width=".9" stroke-linecap="round" stroke-linejoin="round">' +
  '<path transform="translate(3.33 3.33)" d="M1.04 0L4.79 0C5.37 0 5.83 0.47 5.83 1.04L5.83 4.79C5.83 5.37 5.37 5.83 4.79 5.83L1.04 5.83C0.47 5.83 0 5.37 0 4.79L0 1.04C0 0.47 0.47 0 1.04 0Z"/>' +
  '<path transform="translate(0.83 0.83)" d="M0.83 5.83C0.38 5.83 0 5.46 0 5L0 0.83C0 0.38 0.38 0 0.83 0L5 0C5.46 0 5.83 0.38 5.83 0.83"/></g></svg>';
const CHECK_ICON = '<svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true" focusable="false"><path transform="translate(1.67 2.5)" d="M6.67 0L2.08 4.58L0 2.5" stroke="currentColor" stroke-width=".9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
// the email line's "Copy here" <-> "Copied" (fahmi, Dec 2 13:55 WIB: his pick, the ink swap): one clock v, 0 (Copy here) ..
// SWAP s (Copied), run forwards or back from wherever it is, so a click midway never jumps. The word dissolves in the site's
// blotches (blotch-reveal.js, drawn 1:1 here: the line is small), then the other blooms in; the underline draws away
// to the left. (fahmi, 14:03 WIB: "too slow", the text centred, its box a fixed width, the icon in its place) both words sit
// centred in a box as wide as "Copy here", so the icon never moves: the copy shape goes out where the check comes in
const SWAP = 0.3, PART = { out: [0, 0.14], line: [0, 0.13], in: [0.14, 0.3], icoOut: [0, 0.14], icoIn: [0.14, 0.29] };
const within = ([a, b], v) => Math.min(Math.max((v - a) / (b - a), 0), 1), easeIO = (x) => x * x * (3 - 2 * x);
function inkSwap(mail) {
  const q = (s) => mail.querySelector(s), act = q('.ce-rest .ce-t'), line = q('.ce-u'), copy = q('.ce-rest svg'), done = q('.ce-done .ce-t'), check = q('.ce-done svg');
  const at = (f, u) => blotchInk(f[0], f[1], f[2], u) * Math.min(1, u / 0.15);   // (from nothing: the first blotches never pop)
  const ink = (el, seed) => {            // an element's blotches: paint(u), 0 gone .. 1 whole
    let w = 0, h = 0, F = null, cv = null, g = null, img = null, even = null;
    return (u) => {
      if (u <= 0) { setMask(el, HIDE); return; }
      if (u >= 1) { setMask(el, ''); return; }
      const r = el.getBoundingClientRect(), W = Math.max(1, Math.ceil(r.width)), H = Math.max(1, Math.ceil(r.height));
      if (W !== w || H !== h) {
        w = W; h = H; F = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) F.push(blotchAt(i * 1.4 + seed * 97, j * 1.4 + seed * 31));
        cv = document.createElement('canvas'); cv.width = w; cv.height = h; g = cv.getContext('2d'); img = g.createImageData(w, h);
        even = []; for (let n = 0; n <= 24; n++) { let a = 0; for (const f of F) a += at(f, n / 24); even.push(a / F.length); }   // (how much ink there is at each moment)
      }
      let n = 1; while (n < 24 && even[n] < u) n++;          // (on a word this small the blotches would all go in two frames: the ink goes evenly)
      const x = (n - 1 + Math.min(Math.max((u - even[n - 1]) / Math.max(even[n] - even[n - 1], 1e-4), 0), 1)) / 24;
      for (let k = 0; k < F.length; k++) img.data[k * 4 + 3] = Math.round(at(F[k], x) * 255);
      g.putImageData(img, 0, 0); setMask(el, `url(${cv.toDataURL()})`, w, h);
    };
  };
  const pAct = ink(act, 1), pCopy = ink(copy, 2), pDone = ink(done, 3), pCheck = ink(check, 4);
  let v = 0, to = 0, raf = 0, last = 0;
  const paint = () => {
    pAct(1 - within(PART.out, v)); pDone(within(PART.in, v)); pCopy(1 - within(PART.icoOut, v)); pCheck(within(PART.icoIn, v));
    line.style.clipPath = `inset(0 ${(100 * easeIO(within(PART.line, v))).toFixed(1)}% -4px 0)`;
  };
  const rest = () => {                    // at an end: the plain line, as the stylesheet has it
    raf = 0; mail.classList.remove('swap');
    for (const el of [act, copy, done, check]) setMask(el, ''); line.style.clipPath = '';
  };
  const step = (now) => {
    v += Math.sign(to - v) * Math.min(Math.abs(to - v), Math.min(now - last, 50) / 1000); last = now;
    if (v === to) { rest(); return; }
    paint(); raf = requestAnimationFrame(step);
  };
  return (on) => {
    to = on ? SWAP : 0; mail.classList.toggle('done', on);
    if (raf || v === to) return;
    mail.classList.add('swap'); paint(); last = performance.now(); raf = requestAnimationFrame(step);
  };
}
// the carved Φ: GFS Neohellenic 32 (its glyph from Figma 726:667, in its 22 x 33 box), inner shade above, lit edge below
const PHI = 'M18.94 9.73C18.94 11.75 18.28 13.48 16.96 14.91C15.47 16.51 13.37 17.37 10.66 17.47C10.72 18.52 10.83 19.32 10.98 19.87L8.13 19.87C8.23 19.59 8.34 18.81 8.45 17.5C5.76 17.5 3.64 16.67 2.08 15.01C0.69 13.56 0 11.8 0 9.73C0 7.49 0.68 5.64 2.05 4.19C3.58 2.51 5.71 1.66 8.42 1.66C8.39 1.11 8.3 0.55 8.13 0L10.94 0C10.92 0.32 10.86 0.87 10.75 1.66C13.57 1.66 15.69 2.51 17.12 4.19C18.34 5.6 18.94 7.45 18.94 9.73ZM16.8 9.73C16.84 5.53 14.79 3.39 10.66 3.33C10.63 3.95 10.62 4.8 10.62 5.89C10.62 6.98 10.62 8.3 10.62 9.86L10.62 15.71C12.71 15.71 14.3 15.09 15.39 13.86C16.33 12.79 16.8 11.41 16.8 9.73ZM8.51 15.71L8.51 9.89C8.51 8.01 8.51 6.53 8.51 5.44C8.51 4.35 8.5 3.66 8.48 3.36C6.47 3.36 4.93 3.94 3.84 5.09C2.75 6.22 2.22 7.75 2.24 9.7C2.28 11.45 2.75 12.83 3.65 13.86C4.74 15.09 6.36 15.71 8.51 15.71Z';
const phiSvg = () => `<svg class="cta-mark" width="22" height="33" viewBox="0 0 22 33" overflow="visible" aria-hidden="true" focusable="false"><defs>` +
  fx5('c5-phi', [[...W5, 0.07, 0, 1, 0]], [[...K5, 0.55, 0, 1, 1]]) +
  `</defs><path transform="translate(1.43 7.13)" d="${PHI}" fill="#ECE8E2" fill-opacity=".6" filter="url(#c5-phi)"/></svg>`;

// ---- the Let's Talk stone (viewBox 352 x 38, Figma 719:626 / 633 / 646: the geometry is the same in every state)
const STONE = {
  slot: { x: 0, y: 0.04, d: 'M1.8 0.06L9.78 0.5L17.71 0.16L25.63 0.45L33.33 0.45L41.47 0.16L49.37 0.35L57.39 0.06L65.09 0.48L73.28 0.04L81.17 0.27L88.87 0.35L96.71 0.48L104.99 0.05L112.54 0.29L120.61 0.05L128.56 0.12L136.59 0.13L144.21 0.32L152.53 0.02L160.2 0.26L168.01 0.44L176.14 0.09L184.02 0.44L191.81 0.36L199.96 0.43L207.97 0.27L215.82 0.09L223.48 0.35L231.52 0L239.45 0.43L247.3 0.16L255.3 0.35L263.25 0.16L271.03 0.1L278.92 0.13L286.95 0.2L294.75 0.37L302.74 0.4L310.7 0.04L318.7 0.38L326.56 0.04L334.58 0.39L342.61 0.31L351.6 1.16L352 1.96L351.63 8.67L351.8 15.56L351.51 22.38L351.51 29.16L350.8 37.76L350 37.96L342.26 37.55L334.32 37.63L326.14 37.87L318.45 37.73L310.48 37.69L302.43 37.58L294.71 37.7L286.73 37.77L278.86 37.72L270.95 37.53L262.7 37.8L255.12 37.76L247.09 37.6L239.34 37.8L231.31 37.5L223.41 37.87L215.44 37.48L207.45 37.84L199.39 37.78L191.69 37.68L183.85 37.76L175.7 37.74L167.81 37.85L159.82 37.74L152.11 37.6L144.24 37.81L136.1 37.76L128.37 37.66L120.18 37.56L112.26 37.47L104.71 37.69L96.48 37.46L88.72 37.49L80.63 37.68L72.92 37.47L64.75 37.6L57.16 37.7L49 37.55L41.23 37.55L33.09 37.46L25.5 37.46L17.58 37.76L9.51 37.82L0.3 36.56L0 35.76L0.22 28.91L0.43 22.1L0.09 15.33L0.3 8.81L0.9 0.46L1.8 0.06Z' },
  crack: { x: 318.16, y: -7.21, d: 'M0.68 7.57L2.62 5.57L1.96 4.07L5.56 2.85L8.01 0.99L12.06 0.22L12.02 0L7.87 0.63L5.32 2.37L1.52 3.55L1.86 5.25L0 6.85L0.68 7.57Z' },
  stone: { x: 2.19, y: 2, d: 'M3.01 0.4L11.24 0.79L19.2 0.93L27.2 0.77L35.31 0.74L43.78 0.58L51.59 0.69L60.01 0.67L68.13 0.73L76.05 0.58L84.1 0.35L92.34 0.58L100.29 0.8L108.5 0.54L116.76 0.33L124.9 0.68L132.79 0.54L140.88 0.36L149.28 0.35L157.34 0.36L165.39 0.4L173.5 0.73L181.8 0.49L189.69 0.28L197.78 0.17L205.89 0.17L214.25 0.45L222.05 0.7L230.46 0.66L238.46 0.3L246.79 0.21L254.81 0.2L262.71 0.24L270.81 0.58L279 0.06L287.13 0.46L295.36 0.43L303.34 0.09L311.59 0.34L319.7 0.05L327.81 0.2L330.31 3.1L333.01 4.2L335.61 6.9L339.21 7.8L342.71 9.6L347.41 11.2L347.51 11.2L347.08 15.24L347.12 19.51L347.08 23.38L347.42 27.59L346.21 33.7L345.61 34L338.1 33.6L330.66 33.92L323.32 33.96L315.83 33.56L308.36 33.57L300.81 33.94L293.51 33.45L286.01 33.46L278.87 33.49L271.17 33.44L263.96 33.68L256.43 33.83L249.1 33.43L241.49 33.91L234.1 33.41L226.62 33.67L219.4 33.8L211.75 33.67L204.39 33.5L196.82 33.87L189.35 33.72L182.17 33.46L174.46 33.35L167.35 33.85L159.68 33.73L152.27 33.51L145.02 33.32L137.63 33.75L130.12 33.48L122.59 32.77L115.29 33.68L107.84 33.33L100.42 33.38L92.78 33.26L85.36 33.38L77.8 33.62L70.52 33.68L63.17 33.61L55.71 33.25L48.41 33.5L40.87 33.68L33.36 33.36L26 33.6L18.42 33.78L11.24 33.49L0.91 31.9L0.01 29.6L0.06 24.08L0.11 18.77L0 13.58L0.1 8.09L1.11 0.9L3.01 0.4ZM329.01 0L331.7 0.16L334.48 0.27L337.07 0.28L339.67 0.36L342.54 0.25L347.21 1L348.01 2.9L347.91 9.9L343.21 8.5L339.81 6.8L336.21 5.9L333.71 3.3L330.91 2.1L329.01 0Z' },
  pits: { x: 9.09, y: 4.91, d: 'M192.68 7.55L192.04 8.13L191.28 7.99L191.31 7.39L191.69 7.1L192.25 7.16L192.68 7.55ZM230.58 2.82L229.86 3.24L229.23 3.16L229.28 2.77L229.7 2.31L230.31 2.43L230.58 2.82ZM253.77 23.75L253.27 24.04L252.87 23.92L252.6 23.55L252.93 23.31L253.49 23.37L253.77 23.75ZM102.58 0.96L102 1.65L101.21 1.37L100.95 0.86L101.48 0L102.46 0.29L102.58 0.96ZM192 13.73L191.71 14.11L191.19 14.01L190.76 13.54L191.27 13.23L191.68 13.39L192 13.73ZM16.57 4.55L16.22 5.17L15.01 4.87L14.88 4.2L15.45 3.52L16.22 3.68L16.57 4.55ZM115.9 27.11L115.5 27.23L115.21 27.19L115.13 26.94L115.36 26.64L115.8 26.72L115.9 27.11ZM175.16 12.1L174.81 12.41L174.12 12.28L173.96 11.96L174.48 11.54L174.9 11.7L175.16 12.1ZM314.57 27.11L314.29 27.39L313.84 27.27L313.87 27L314.11 26.7L314.44 26.87L314.57 27.11ZM194.94 2.3L194.37 2.63L193.45 2.54L193.45 1.94L193.66 1.45L194.79 1.68L194.94 2.3ZM117.57 5.76L117.21 6.31L116.78 6.07L116.52 5.71L117.04 5.41L117.5 5.5L117.57 5.76ZM0.74 3.85L0.59 4.13L0.26 4.02L0 3.73L0.31 3.46L0.74 3.52L0.74 3.85ZM164.13 10.1L163.81 10.44L163.28 10.34L163.25 10.04L163.54 9.61L163.97 9.78L164.13 10.1ZM115.57 20.08L115.13 20.41L114.55 20.54L114.49 19.91L114.79 19.35L115.46 19.42L115.57 20.08ZM197.12 10.42L196.48 10.73L196.08 10.65L195.63 10.15L196.3 9.82L196.95 9.83L197.12 10.42ZM215.1 24.61L214.82 24.89L214.4 24.73L214.03 24.48L214.44 24.04L215.09 24.12L215.1 24.61ZM175.38 13.88L174.61 14.32L173.47 14.32L173.38 13.4L174.02 12.96L174.87 12.83L175.38 13.88ZM80.13 2.45L79.31 3.07L78.06 2.93L77.94 2.26L78.65 1.7L79.77 1.74L80.13 2.45ZM157.38 10.18L157.16 10.44L156.72 10.28L156.42 9.97L156.78 9.82L157.28 9.82L157.38 10.18ZM276.15 1.54L276.01 2.29L274.89 2.18L274.74 1.42L275.11 0.63L276.01 1.12L276.15 1.54ZM164.98 23.61L164.49 24.15L163.68 23.98L163.51 23.51L163.94 22.89L164.54 23.05L164.98 23.61ZM124.54 15.44L124.03 15.74L123.39 15.63L123.33 15.21L123.74 14.93L124.2 14.91L124.54 15.44ZM202.84 10.17L202.34 10.71L201.71 10.5L201.59 9.97L201.95 9.67L202.61 9.72L202.84 10.17ZM203.09 26.25L202.67 26.46L202.06 26.47L201.99 25.92L202.31 25.5L202.84 25.55L203.09 26.25ZM38.61 27.5L37.92 28.05L36.98 28.1L36.65 27.43L37.26 26.85L38.61 26.85L38.61 27.5ZM217.55 16.05L217.24 16.32L216.81 16.31L216.67 15.91L216.87 15.55L217.39 15.69L217.55 16.05ZM54.27 4.78L53.99 5.12L53.49 5.1L53.46 4.61L53.66 4.41L54.11 4.47L54.27 4.78ZM30.47 24.85L30.12 25.02L29.84 24.99L29.69 24.76L30.01 24.52L30.4 24.47L30.47 24.85ZM247.54 26.74L247.1 27.31L246.35 27.08L246.27 26.64L246.73 26.29L247.18 26.34L247.54 26.74ZM146.94 8.65L146.36 9.27L145.5 9.03L145.27 8.22L145.91 7.96L146.64 7.99L146.94 8.65ZM133.77 23.91L133.25 24.33L132.77 24.24L132.44 23.69L132.94 23.28L133.47 23.38L133.77 23.91ZM154.29 2.88L153.76 3.16L153.01 3.12L152.8 2.54L153.18 1.91L153.88 2.23L154.29 2.88ZM114.57 11.62L113.95 11.92L113.15 12.12L112.96 11.36L113.3 10.83L114.28 11.12L114.57 11.62ZM191.24 6.15L190.95 6.66L190.14 6.45L189.9 6.07L190.56 5.61L191.16 5.73L191.24 6.15ZM109.42 7.74L108.93 7.95L108.59 7.92L108.4 7.55L108.8 7.25L109.18 7.35L109.42 7.74ZM103.52 4.02L102.71 4.48L101.91 4.15L101.42 3.56L102.14 3.12L103.11 3.01L103.52 4.02ZM196.2 15.04L195.51 15.53L194.77 15.13L194.35 14.75L195.12 14.1L195.84 14.39L196.2 15.04ZM129.52 4.33L129.23 4.66L128.84 4.61L128.49 4.13L128.96 3.8L129.53 3.95L129.52 4.33ZM13.45 1.42L13.13 1.53L12.72 1.59L12.55 1.21L12.93 0.98L13.23 1.18L13.45 1.42ZM38.64 2.67L38.24 3.06L37.24 2.81L36.73 2.34L37.6 1.67L38.46 1.94L38.64 2.67ZM128.52 4.2L127.66 4.91L126.49 4.56L126.07 3.87L126.99 3.22L127.8 3.46L128.52 4.2ZM163.14 27.34L162.72 27.56L162.18 27.6L162.08 27.13L162.45 26.9L162.96 26.95L163.14 27.34ZM142.82 18.99L142.23 19.35L141.56 19.24L141.52 18.76L142.02 18.21L142.44 18.46L142.82 18.99ZM136.38 17.51L135.95 17.73L135.25 17.7L135.24 17.31L135.47 16.91L136.06 17.03L136.38 17.51ZM335.89 5.57L335.54 5.98L334.68 5.85L334.54 5.32L335.13 4.99L335.58 4.95L335.89 5.57ZM169.47 3.11L169.21 3.58L168.46 3.46L168.33 2.96L168.77 2.6L169.29 2.63L169.47 3.11Z' },
  marks: { x: 10.97, y: 4.94, d: 'M307.02 2.12L308.86 0M221.57 8.61L224.02 7.1M270.03 24.09L271.97 23.15M204.27 5.7L206.23 4.82M106.63 13.66L109.37 9.6M148.91 11.82L151.96 7.84M174.94 26.46L176.43 24.46M167.65 15.24L169.49 12.33M204.27 11.08L208.75 8.63M197.61 13.7L201.29 11.92M168.75 16.25L170.74 15.31M137.8 21.12L139.71 19.01M220.4 15.05L224.51 12.24M112.69 11.43L117.51 9.23M258.05 3.38L259.94 2.25M0 26.99L2.04 23.77M212.81 14.6L216.03 11.25M229.3 8.43L231.49 5.83M106.9 6.31L108.78 3.65M202.23 9.35L204.68 6.39M118.31 2.96L119.9 0.95M133.17 24.01L136.41 20.85M227.34 2.77L228.97 0.6M202.51 24.23L203.97 22.29M122.48 22.31L125.4 20.13M188.64 16.81L191.85 14.64' },
  cracks: { x: 1.89, y: 1.9, d: 'M205.02 34.26L206.07 31.22L205.18 28.57L207.19 26.2L207.63 23.72L207.39 23.68L206.83 26L204.64 28.43L205.35 31.18L204.2 33.94L205.02 34.26ZM0 22.07L2.83 22.8L4.53 21.61L7.18 22.22L7.24 21.98L4.49 21.19L2.79 22.2L0.22 21.33L0 22.07ZM262.08 0L261.45 2.56L263.13 4.25L262.7 6.27L262.92 6.33L263.49 4.15L261.97 2.44L262.74 0.2L262.08 0Z' },
};
// (Dec 2, his frame 760:16397) the stone 234 wide: Figma stretches the instance's vectors across (x times 234 / 352) and
// leaves its effects as they are, so the paths' x are scaled here and the looks, grain and shadows drawn at 1:1
const SW = 234, SK = SW / 352;
const scaleX = (d, k) => { let i = 0; return d.replace(/[MLZ]|\d*\.?\d+/g, (t) => {
  if (t === 'M' || t === 'L' || t === 'Z') { i = 0; return t; }
  return i++ % 2 ? t : String(+(+t * k).toFixed(2)); }); };
for (const o of Object.values(STONE)) { o.x = +(o.x * SK).toFixed(3); o.d = scaleX(o.d, SK); }
// Rest = the nav's raised (selected) stone, Hover = its hover look, Pressed = its press look (LOOKS5); the slot, the
// wall crack, the pits, chisel marks and cracks as there; the grain: the Figma set's two layers on the slot and the stone
function stoneArt() {
  const S = STONE;
  const defs = [
    lg5('c5g-slot', [[0, '#090909'], [0.5, '#111110'], [1, '#171716']]),
    fx5('c5f-slot', [[...W5, 0.11, 0, 1, 0]], [[...K5, 0.9, 0, 2.5, 3], [...K5, 0.5, 1.5, 0, 2.5], [...K5, 0.25, -1, 0, 2], [...W5, 0.05, 0, -1, 0]]),
    grain5('c5n-slot-d', 2, 0.14, 7), grain5('c5n-slot-l', 0.7, 0.6, 3),
    grain5('c5n-stone-l', 0.6, 0.7, 5), grain5('c5n-stone-d', 1.8, 0.16, 9),
  ];
  for (const [k, L] of Object.entries(LOOKS5)) {
    defs.push(lg5('c5g-' + k, L.grad), fx5('c5f-' + k, L.drops, L.inners));
    L.mottle.forEach(([c, a, cx, cy], i) => defs.push(rg5(`c5m-${k}-${i}`, cx, cy, c, a)));
  }
  const G = (o, inner) => `<g transform="translate(${o.x} ${o.y})">${inner}</g>`;
  const P = (d, a) => `<path d="${d}" ${a}/>`;
  const lipFill = (d, op, dx, dy, a) => P(d, `transform="translate(${dx} ${dy})" fill="#fff" fill-opacity="${op}"`) + P(d, a);
  const marks = (d, L) => P(d, `transform="translate(.4 .6)" stroke="#fff" stroke-opacity="${L.mlip}" stroke-width=".7" stroke-linecap="round" fill="none"`) +
    P(d, `stroke="#000" stroke-opacity="${L.mark}" stroke-width=".7" stroke-linecap="round" fill="none"`);
  const looks = Object.entries(LOOKS5).map(([k, L]) => `<g class="cs-look cs-${k}">` +
    G(S.stone, P(S.stone.d, `fill="url(#c5g-${k})" filter="url(#c5f-${k})"`) + L.mottle.map((m, i) => P(S.stone.d, `fill="url(#c5m-${k}-${i})"`)).join('') +
      P(S.stone.d, 'fill="#fff" opacity=".09" filter="url(#c5n-stone-l)"') + P(S.stone.d, 'fill="#000" opacity=".38" filter="url(#c5n-stone-d)"')) +
    G(S.pits, lipFill(S.pits.d, L.mlip, 0.2, 0.5, `fill="#000" fill-opacity="${L.pit}"`)) +
    G(S.marks, marks(S.marks.d, L)) +
    G(S.cracks, lipFill(S.cracks.d, L.clip, 0, 0.7, `fill="#000" fill-opacity="${L.crack}"`)) + '</g>').join('');
  return `<svg class="cs-art" viewBox="0 0 ${SW} 38" fill="none" overflow="visible" aria-hidden="true" focusable="false"><defs>${defs.join('')}</defs>` +
    G(S.slot, P(S.slot.d, 'fill="url(#c5g-slot)" filter="url(#c5f-slot)"') +
      P(S.slot.d, 'fill="#000" opacity=".45" filter="url(#c5n-slot-d)"') + P(S.slot.d, 'fill="#fff" opacity=".07" filter="url(#c5n-slot-l)"')) +
    G(S.crack, lipFill(S.crack.d, 0.1, 0, 0.7, 'fill="#000" fill-opacity=".82"')) + looks + '</svg>';
}

export function createProjectCta({ parent, still = false }) {
  const RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const style = document.createElement('style');
  style.textContent = `
  @font-face { font-family: 'GFS Neohellenic'; src: url('/intro/fonts/GFSNeohellenic-Regular.woff2') format('woff2'); font-weight: 400; font-style: normal; font-display: swap; }
  @font-face { font-family: 'Geist'; src: url(/intro/fonts/Geist-Regular.woff2) format('woff2'); font-weight: 400; font-style: normal; font-display: block; }
  .cta-dark { position: fixed; inset: 0; z-index: 1; pointer-events: none; background: #000; opacity: 0;   /* the page behind, black on arrival */
    transition: opacity .6s cubic-bezier(.45, 0, .25, 1); }
  .cta-dark.on { opacity: 1; }
  @media (prefers-reduced-motion: reduce) { .cta-dark { transition: none; } }
  #pcta { position: relative; z-index: 1; height: 100vh; height: 100svh; min-height: 520px; box-sizing: border-box; overflow: hidden; color: rgba(232, 228, 222, 0.86); }
  #pcta .cta-bg { position: absolute; inset: 0; z-index: 0; isolation: isolate; pointer-events: none; }     /* the column (cta-balloon-wall.js) */
  #pcta.join { background: #121110; }                  /* (under the wall until its code is in: the room's darkest stone) */
  #pcta.join::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 2px; z-index: 2; pointer-events: none;   /* the joint: a cut line, its lit lip under it */
    background: linear-gradient(rgba(0, 0, 0, 0.62) 0 1px, rgba(236, 232, 226, 0.09) 1px 2px); }
  /* (Dec 4, ?simple on phones: simple-room.js) the carved wall a still picture (the wall at phone size, its carving whole),
     a soft warm light drifting slowly over it: no WebGL */
  #pcta.still .cta-bg { overflow: hidden; background: linear-gradient(rgba(0, 0, 0, 0.22), rgba(0, 0, 0, 0.22)), #121110 url(/cta-column/still-p1.webp) center / cover no-repeat; --wall-a: 1; }
  #pcta.still .cta-bg::before { content: ''; position: absolute; left: -40%; top: -40%; width: 180%; height: 180%; pointer-events: none;
    background: radial-gradient(closest-side, rgba(255, 236, 208, 0.13), rgba(255, 236, 208, 0.05) 55%, rgba(255, 236, 208, 0) 100%);
    animation: cta-light 16s ease-in-out infinite alternate; will-change: transform; }
  @keyframes cta-light { 0% { transform: translate(-22%, -18%); } 50% { transform: translate(18%, -4%); } 100% { transform: translate(-6%, 20%); } }
  @media (prefers-reduced-motion: reduce) { #pcta.still .cta-bg::before { animation: none; } }
  #pcta.pin .cta-bg { position: fixed; }                /* (pinned to the screen: it fades in and out in place, never scrolls) */
  #pcta .cta-bg canvas { z-index: 0 !important; }
  #pcta > :not(.cta-bg) { z-index: 1; }
  /* the vignette (Figma 726:664): an ellipse 142% of the section, clear to 60%, rgba(8, 7, 6, .45) at its edge */
  #pcta .cta-bg::after { content: ''; position: absolute; inset: 0; z-index: 1; pointer-events: none; opacity: var(--wall-a, 0);   /* (comes in with the wall: on the black it would show as a light ring. Dec 3: 0 until the wall's code sets it, or it covered the screen for a moment as the section was added, .cta-bg being fixed) */
    background: radial-gradient(ellipse 71.01% 71% at 50% 50%, rgba(8, 7, 6, 0) 0%, rgba(8, 7, 6, 0) 60%, rgba(8, 7, 6, 0.45) 100%); }
  #pcta .cta-small { margin: 0; font: 400 12px/20px 'Geist', system-ui, sans-serif; letter-spacing: 0.02em; color: rgba(232, 228, 222, 0.52); }   /* (.52: 4.5:1 on #101010) */
  /* the group (Dec 2, Figma 760:16490): its 104 px centred, on a whole pixel (125 in Figma, before the links came closer); the sentence block and the stone 160 px apart */
  #pcta .cta-row { position: absolute; left: 40px; right: 40px; top: calc(50% - 52px); top: round(down, calc(50% - 52px), 1px);
    display: flex; justify-content: center; align-items: flex-start; gap: min(160px, calc(100% - 794px)); }
  #pcta .cta-lead { flex: none; display: flex; flex-direction: column; align-items: flex-start; }
  #pcta .cta-head { display: flex; align-items: flex-start; gap: 20px; }
  #pcta .cta-act { flex: none; display: flex; flex-direction: column; align-items: center; gap: 15px; }
  #pcta .cta-mark { display: block; flex: none; width: 22px; height: 33px; overflow: visible; }
  #pcta .cta-title { margin: 0; width: 518px; font: 400 24px/32px 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif; letter-spacing: 0;
    color: rgba(236, 232, 226, 0.78); white-space: nowrap; }
  /* the stone: a link to his Telegram */
  #pcta .cta-stone { position: relative; display: block; flex: none; width: 234px; height: 38px; text-decoration: none; -webkit-tap-highlight-color: transparent; }
  #pcta .cs-art { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
  #pcta .cs-look { opacity: 0; transition: opacity .16s ease; }
  #pcta .cs-raised { opacity: 1; }
  #pcta .cs-face { position: absolute; left: 0; right: 0; top: 5.263%; height: 89.474%; box-sizing: border-box; padding: 0 18px;
    display: flex; align-items: center; justify-content: center; white-space: nowrap;
    font: 400 12px/14px 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif; letter-spacing: 0.6px; text-transform: uppercase; }
  #pcta .cs-talk { color: #ffffff; text-shadow: 0 .75px 1px rgba(0, 0, 0, .75); transition: color .16s ease, text-shadow .16s ease; }
  @media (hover: hover) {
    #pcta .cta-stone:hover .cs-raised { opacity: 0; } #pcta .cta-stone:hover .cs-hover { opacity: 1; }
    #pcta .cta-stone:hover .cs-talk { color: #d9d5ce; text-shadow: 0 .75px 1px rgba(0, 0, 0, .6); }
  }
  #pcta .cta-stone:focus { outline: none; }
  #pcta .cta-stone:focus-visible .cs-raised { opacity: 0; } #pcta .cta-stone:focus-visible .cs-hover { opacity: 1; }
  #pcta .cta-stone:focus-visible .cs-talk { color: #d9d5ce; text-shadow: 0 .75px 1px rgba(0, 0, 0, .6); }
  #pcta .cta-stone:active .cs-raised, #pcta .cta-stone:active .cs-hover { opacity: 0; } #pcta .cta-stone:active .cs-press { opacity: 1; }
  #pcta .cta-stone:active .cs-talk { color: #c4c0b9; text-shadow: 0 .75px 0 rgba(255, 255, 255, .06); }
  /* the email line, under the stone */
  #pcta .cta-email { display: inline-flex; align-items: center; margin: 0; padding: 0; border: 0; background: none; cursor: pointer;
    font: inherit; letter-spacing: inherit; color: inherit; -webkit-tap-highlight-color: transparent; }
  #pcta .ce-a { display: grid; }
  #pcta .ce-s { grid-area: 1 / 1; display: inline-flex; align-items: center; gap: 6px; color: rgba(232, 228, 222, 0.82); transition: color .16s ease; }
  #pcta .ce-s svg { display: block; flex: none; }
  #pcta .ce-w { position: relative; }
  #pcta .ce-done .ce-w { flex: 1; text-align: center; }   /* ("Copied" centred in "Copy here"'s width: the two share one grid cell, so the check is where the copy icon was) */
  #pcta .ce-u { position: absolute; left: 0; top: 0; color: transparent; text-decoration: underline; text-decoration-color: transparent; transition: text-decoration-color .16s ease; }   /* (the underline on its own, over the word: it draws away in the swap) */
  #pcta .ce-done, #pcta .cta-email.done .ce-rest { visibility: hidden; }
  #pcta .cta-email.done .ce-done { visibility: visible; }
  #pcta .cta-email.swap .ce-s { visibility: visible; }   /* (the ink swap under way: its masks show and hide the two) */
  @media (hover: hover) {
    #pcta .cta-email:hover .ce-rest { color: #f8f5f0; } #pcta .cta-email:hover .ce-rest .ce-u { text-decoration-color: #f8f5f0; }
  }
  #pcta .cta-email:focus { outline: none; }
  #pcta .cta-email:focus-visible .ce-rest { color: #f8f5f0; } #pcta .cta-email:focus-visible .ce-rest .ce-u { text-decoration-color: #f8f5f0; }
  #pcta .cta-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  /* his links (fahmi, Dec 2 14:17 WIB: closer to the sentence, further left): 20 px seen between the sentence's lowest ink
     and the icons, the first icon's left edge under the H's (each icon sits in its 29 x 33 cell, 8.5 px in) */
  #pcta .cta-links { display: flex; gap: 4px; margin: 7px 0 0 35px; }
  #pcta .cta-links a { display: block; flex: none; width: 29px; height: 33px; color: rgba(232, 228, 222, 0.5); transition: color .16s ease; -webkit-tap-highlight-color: transparent; }
  #pcta .cta-links a svg { display: block; }
  #pcta .cta-links a[href]:hover, #pcta .cta-links a[href]:focus-visible { color: rgba(244, 241, 236, 0.95); outline: none; }
  #pcta .cta-links a:not([href]) { cursor: default; }
  @media (max-width: 1023px) {
    #pcta .cta-row { top: 50%; transform: translateY(-50%); flex-direction: column; justify-content: flex-start; gap: 32px; }
    #pcta .cta-act { margin-left: 42px; }
  }
  @media (max-width: 699px) {
    /* (fahmi, Dec 2 22:59 WIB: "make the content center align so content more balance") one column on the screen's middle: the Φ, the sentence, his links, the stone, the email line */
    #pcta .cta-row { left: 24px; right: 24px; gap: 18px; align-items: center; }   /* (28 px seen between the icons' ink and the stone) */
    #pcta .cta-lead { align-items: center; }
    #pcta .cta-head { flex-direction: column; align-items: center; gap: 4px; }   /* (16 px seen: the Φ's box has room under its ink) */
    #pcta .cta-mark { width: 19.25px; height: 28.875px; }
    /* (fahmi, Dec 4 02:53 WIB: "make the cta in 2 line") one sentence a line, 18/26 (the longer 334 px: a 390 phone has 342; a 375 one lets it into its 24 px sides by 4 px, centred) */
    #pcta .cta-title { width: auto; white-space: nowrap; font-size: 18px; line-height: 26px; text-align: center; }
    #pcta .cta-links { margin-left: 0; }
    #pcta .cta-act { margin-left: 0; max-width: 100%; }
    #pcta .cta-stone { max-width: 100%; height: auto; aspect-ratio: 234 / 38; }
    /* (fahmi, Dec 3 00:22 WIB: "social button at the CTA mobile put that at the bottom edge") his links on the screen's
       bottom edge, centred, level with the sound icon (20 px up); the Φ, the sentence, the stone and the email line one
       group on the middle */
    #pcta .cta-row { top: 0; bottom: 0; transform: none; justify-content: center; gap: 24px; }
    #pcta .cta-links { position: absolute; left: 0; right: 0; bottom: 20px; justify-content: center; margin: 0; }
  }`;
  document.head.appendChild(style);

  const el = document.createElement('section');
  el.id = 'pcta'; el.setAttribute('aria-label', 'Contact');
  // (Dec 4, fahmi on his iPhone: "make it cta section line connect with the showcase project, no use that fading black")
  // phones: the section is the showcase's next part: it scrolls in with its wall already on it (not pinned, no black),
  // a carved line where the two meet, the text comes in once as it arrives and stays until the section is off below
  const JOIN = still || (!RM && !!(window.matchMedia && window.matchMedia('(hover: none)').matches) && window.innerWidth < 700);
  if (still) el.classList.add('still');
  if (JOIN) el.classList.add('join'); else if (!RM) el.classList.add('pin');
  el.innerHTML = `
    <div class="cta-bg" aria-hidden="true"></div>
    <div class="cta-row">
      <div class="cta-lead">
        <div class="cta-head">${phiSvg()}<h2 class="cta-title">${esc(TITLE[0])}<br class="cta-br"> ${esc(TITLE[1])}</h2></div>
        <p class="cta-links">${LINKS.map(([name, url]) => url
          ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" aria-label="${name}">${iconSvg(name)}</a>`
          : `<a aria-disabled="true" aria-label="${name}">${iconSvg(name)}</a>`).join('')}</p>
      </div>
      <div class="cta-act">
        <a class="cta-stone" href="${esc(TALK_URL)}" target="_blank" rel="noopener noreferrer" >${stoneArt()}
          <span class="cs-face"><span class="cs-talk">Let’s Talk</span></span></a>
        <p class="cta-small cta-copyline"><button class="cta-email" type="button"><span>${esc(MAIL.ask)}&nbsp;</span><span class="ce-a"><span class="ce-s ce-rest"><span class="ce-w"><span class="ce-t">${esc(MAIL.act)}</span><span class="ce-u" aria-hidden="true">${esc(MAIL.act)}</span></span>${COPY_ICON}</span><span class="ce-s ce-done"><span class="ce-w"><span class="ce-t">${esc(MAIL.done)}</span></span>${CHECK_ICON}</span></span></button></p>
        <span class="cta-sr" aria-live="polite"></span>
      </div>
    </div>`;
  parent.appendChild(el);
  const dark = document.createElement('div'); dark.className = 'cta-dark'; dark.setAttribute('aria-hidden', 'true');
  parent.insertBefore(dark, el);                        // (right before the section: over the page behind, under the section)

  // the email line: copies his address (never shown); "Copied" and a check for MAIL.hold ms (a second click restarts it)
  const mail = el.querySelector('.cta-email'), live = el.querySelector('.cta-sr');
  if (!CTA_EMAIL) mail.closest('p').hidden = true;
  else {
    let t = 0;
    const copyText = async (s) => {
      try { await navigator.clipboard.writeText(s); return true; } catch (e) { /* (older browsers: the textarea way) */ }
      const ta = document.createElement('textarea'); ta.value = s; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
      document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} ta.remove(); return ok;
    };
    const swap = RM ? (on) => mail.classList.toggle('done', on) : inkSwap(mail);
    mail.addEventListener('click', async () => {
      await copyText(CTA_EMAIL);
      swap(true); live.textContent = 'Email address copied';
      clearTimeout(t); t = setTimeout(() => { swap(false); live.textContent = ''; }, MAIL.hold);
    });
  }

  // the arrival: the black, then the content in reading order, close together, then the wall; back out (all at once,
  // from wherever each is) when the section goes back down
  const steps = [[el.querySelector('.cta-head'), 0], [el.querySelector('.cta-stone'), 100], [el.querySelector('.cta-links'), 200], [el.querySelector('.cta-copyline'), 200]];
  if (RM) for (const [x] of steps) show(x); else for (const [x] of steps) hide(x);
  let shown = false, darkOn = false, ref = 0, first = true, outAt = -1e9, timers = [], raf = 0;
  const wall = (d) => { el.__wall = d; el.dispatchEvent(new CustomEvent('cta:wall', { detail: d })); };   // (__wall: for a wall loaded later)
  const setDark = (v) => {
    if (v === darkOn) return; darkOn = v;
    dark.style.transitionDelay = v ? '0s' : Math.max(0, DARK_WAIT - (performance.now() - outAt)) + 'ms';
    dark.classList.toggle('on', v);
  };
  const set = (v) => {
    if (v === shown) return; shown = v;
    if (JOIN) { timers.forEach(clearTimeout); timers = []; if (v) for (const [x, ms] of steps) timers.push(setTimeout(() => rowTo(x, 1, 0.8), ms / 2)); else for (const [x] of steps) hide(x); return; }
    if (v) setDark(true); else outAt = performance.now();
    if (RM) return;
    timers.forEach(clearTimeout); timers = [];
    if (v) {
      // (Dec 4, fahmi's iPhone: "cta long wait to appear") phones: the text with the black, whole in about 0.9 s, the wall with it
      const P = !!(window.matchMedia && window.matchMedia('(hover: none)').matches) && window.innerWidth < 700;
      for (const [x, ms] of steps) timers.push(setTimeout(() => rowTo(x, 1, P ? 0.8 : undefined), P ? ms / 2 : CONTENT_DELAY + ms));
      timers.push(setTimeout(() => wall(1), P ? 0 : CONTENT_DELAY + WALL_AFTER));
    } else { for (const [x] of steps) rowTo(x, -1); wall(-1); }
  };
  let wallOn = false;
  const check = () => {
    raf = 0; const t = el.getBoundingClientRect().top / window.innerHeight;
    if (JOIN) {                                       // (the wall there as it comes into view; the text once, until it is off below)
      if (t < 1 !== wallOn) { wallOn = t < 1; wall(wallOn ? 2 : -2); }
      if (!shown && t <= ARRIVE) set(true); else if (shown && t >= 1) set(false);
      return;
    }
    // ref: the deepest point while in (back up UP from it = out), the highest while out (back down DOWN from it = in)
    if (first) { first = false; ref = t; if (t <= ARRIVE) set(true); }
    else if (shown) { ref = Math.min(ref, t); if (t > ref + UP || t > LEAVE) { set(false); ref = t; } }
    else { ref = Math.max(ref, t); if (t <= ARRIVE && t < ref - DOWN) { set(true); ref = t; } }
    if (darkOn && !shown && t > LEAVE) setDark(false);
  };
  const later = () => { if (!raf) raf = requestAnimationFrame(check); };
  addEventListener('scroll', later, { passive: true }); addEventListener('resize', later); later();

  return { el, bg: el.querySelector('.cta-bg') };
}

// the column's wall (cta-balloon-wall.js, the heaviest part of this section) loaded on demand (Lighthouse, Dec 2: its
// code held the pages' first paint back); an arrival that came before it is passed on
export function loadCtaWall(cta) {
  return import('./cta-balloon-wall.js').then(({ createBalloonWall }) => {
    const w = createBalloonWall({ section: cta.el, bg: cta.bg });
    if (cta.el.__wall > 0) cta.el.dispatchEvent(new CustomEvent('cta:wall', { detail: cta.el.__wall }));
    return w;
  });
}
