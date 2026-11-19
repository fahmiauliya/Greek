// Section part: a smoother, heavier scroll for the room's showcase (scroll 11) only, and a settle that always rests on
// one project (fahmi: a flick carried a whole card through in a tenth of a second and it never rested on one).
// - In the room (from the burn's end down), the wheel, a trackpad and the keys move a target; the page's own scroll
//   eases toward it (an exponential glide: one notch or a flick plays out over about 0.8 s, no overshoot). Above the
//   room (the hero and its burn), scrolling back up out of the room, an open project page, and touch: native.
// - The settle: about 180 ms after the last input, the scroll glides (ease-out, about 0.6 s) to a stop (each card's rest
//   spot, and the contact section at the end): moved more than a little from where it rested, the nearest stop in the
//   direction it went (one notch: the next project), else back to where it was. Any new input takes over from there.
// - Nothing runs at rest: one frame loop only while it glides.
const GLIDE_S = 0.3;                        // the glide's time constant (95% in about 0.9 s)
const SETTLE_S = 0.58;                      // the settle's (ease-out, no overshoot): heavy enough that the next cover takes over 0.6 s to clear
const SETTLE_AFTER = 180;                   // ms without input before it settles

export function createRoomScroll({ minY, stops, blocked = () => false }) {
  let target = 0, cur = 0, tau = GLIDE_S, raf = 0, last = 0, own = false, settleT = 0, touchAt = -1e9, restY = null;
  const maxY = () => document.documentElement.scrollHeight - window.innerHeight;
  const inRoom = () => window.scrollY >= minY() - 1;
  const clamp = (y) => Math.min(maxY(), Math.max(minY(), y));

  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
  function frame(t) {
    raf = 0;
    if (blocked()) return;
    const dt = Math.min(0.05, Math.max(0.001, (t - last) / 1000)); last = t;
    let d = (target - cur) * (1 - Math.exp(-dt / tau));
    const floor = 75 * dt;                                            // (the tail at least 75 px/s: no sub-pixel crawl)
    if (Math.abs(d) < floor) d = Math.sign(target - cur) * Math.min(Math.abs(target - cur), floor);
    cur += d;
    if (Math.abs(target - cur) < 0.5) cur = target;
    own = true; window.scrollTo(0, Math.round(cur * 2) / 2); own = false;
    if (cur !== target) raf = requestAnimationFrame(frame);
  }
  function go(y, t) {
    target = clamp(y); tau = t;
    if (!raf) { cur = window.scrollY; last = performance.now(); raf = requestAnimationFrame(frame); }
  }
  function settleSoon() {
    clearTimeout(settleT);
    settleT = setTimeout(() => {
      if (blocked() || !inRoom() || performance.now() - touchAt < 1200) return;
      const at = raf ? target : window.scrollY, list = stops();
      if (!list.length) return;
      const from = restY === null ? at : restY, moved = at - from; restY = null;
      let pool = list;
      if (Math.abs(moved) > 0.02 * window.innerHeight) {               // went somewhere: the next stop that way at least
        const ahead = list.filter((v) => (moved > 0 ? v > from + 1 : v < from - 1));
        if (ahead.length) pool = ahead;
      }
      let best = pool[0];
      for (const v of pool) if (Math.abs(v - at) < Math.abs(best - at)) best = v;
      if (Math.abs(best - window.scrollY) > 0.5) go(best, SETTLE_S);
    }, SETTLE_AFTER);
  }

  window.addEventListener('wheel', (e) => {
    if (e.ctrlKey || blocked() || !inRoom()) return;                   // (pinch zoom, a page open, the hero: native)
    const dy = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? window.innerHeight : 1);
    const from = raf ? target : window.scrollY;
    if (dy < 0 && from <= minY() + 0.5) { stop(); return; }           // back up out of the room: native, into the burn
    e.preventDefault();
    if (restY === null) restY = window.scrollY;                       // (where this run of input started from)
    go(from + dy, GLIDE_S);
    settleSoon();
  }, { passive: false });

  window.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || blocked() || !inRoom()) return;
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    const k = e.key, down = k === 'ArrowDown' || k === 'PageDown' || (k === ' ' && !e.shiftKey && tag !== 'BUTTON');
    const up = k === 'ArrowUp' || k === 'PageUp' || (k === ' ' && e.shiftKey && tag !== 'BUTTON');
    if (!down && !up) return;
    const from = raf ? target : window.scrollY, list = stops();
    const next = down ? list.find((s) => s > from + 1) : [...list].reverse().find((s) => s < from - 1);
    if (next === undefined) { if (up) { stop(); return; } e.preventDefault(); return; }   // (above the first: native, into the burn)
    e.preventDefault();
    go(next, GLIDE_S);
  });

  window.addEventListener('touchstart', () => { touchAt = performance.now(); stop(); clearTimeout(settleT); }, { passive: true });
  window.addEventListener('scroll', () => {
    if (own) return;
    if (!raf) { cur = target = window.scrollY; if (inRoom() && performance.now() - touchAt > 1200) settleSoon(); }   // (the scrollbar, a jump)
  }, { passive: true });

  return { stop() { stop(); clearTimeout(settleT); }, get moving() { return !!raf; } };
}
