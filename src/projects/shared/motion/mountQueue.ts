// Greek site: the project pages' React work, one piece per frame (src/projects/island.jsx, useNearView.ts).
//
// Mounting a tile, or a heavy scene inside one, can take tens of ms; done in a frame of its own each, nothing piles up
// into one long frame. Each job runs at the start of a frame (in requestAnimationFrame), synchronously (its callers
// use flushSync), the nearest to the screen first (its priority: px from the viewport, smaller first). The frame loop
// runs only while jobs wait; frozen (a page closing), jobs wait and nothing runs.
type Job = { run: () => void; priority: () => number };
const jobs: Job[] = [];
let frame = 0;
let frozen = false;

function step() {
  frame = 0;
  if (frozen || !jobs.length) return;
  let best = 0, bestAt = Infinity;
  jobs.forEach((job, index) => { const at = job.priority(); if (at < bestAt) { best = index; bestAt = at; } });
  const [job] = jobs.splice(best, 1);
  job.run();
  kick();
}
function kick() { if (!frame && !frozen && jobs.length) frame = requestAnimationFrame(step); }

/** Queues run for a frame of its own; returns a cancel. */
export function enqueue(run: () => void, priority: () => number = () => 0) {
  const job = { run, priority };
  jobs.push(job);
  kick();
  return () => { const index = jobs.indexOf(job); if (index >= 0) jobs.splice(index, 1); };
}

/** Holds (true) or releases (false) the queue; while held, near-view changes are ignored too (useNearView). */
export function setFrozen(value: boolean) {
  frozen = value;
  if (frozen && frame) { cancelAnimationFrame(frame); frame = 0; }
  kick();
}
export const isFrozen = () => frozen;

/** Drops every waiting job (the page is gone). */
export function clearQueue() { jobs.length = 0; if (frame) { cancelAnimationFrame(frame); frame = 0; } }

/** px from the window's visible band (0 on screen): the queue's priority for an element. */
export function distanceFromScreen(element: Element) {
  const r = element.getBoundingClientRect();
  return r.bottom < 0 ? -r.bottom : r.top > window.innerHeight ? r.top - window.innerHeight : 0;
}
