import { useEffect, useRef, useState, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import { distanceFromScreen, enqueue, isFrozen } from './mountQueue';

// Whether a motion should be live: near the screen (within one screen height of it) — or, with
// `reach` 'screen', actually on it —
// not under an open project page, and, on the home page, in the Works tab that's showing
// (the hidden tab's cards load only once it's opened, and pause while it's hidden). Motions mount when this turns true and unmount
// when it turns false, so they load only when they're about to be seen and cost
// nothing once they're far away or covered. Hiding a motion doesn't stop its
// animation loop; unmounting does.
//
// Inside a project page the page itself scrolls (.project-layer), so it is the root
// the distance is measured against. On the home page the window is, and an open
// project page (html.project-open, projectTransition.ts) covers everything there.
// 'near' (within a screen height) decides what loads, so it's ready before it's seen; 'screen'
// decides what plays, so nothing animates out of sight; 'focus' is 'screen' narrowed to the
// motions across the middle of the screen (below), so only a row of them plays at a time.
// Greek site: as on the Personal Website, 'near' (a screen ahead) decides what mounts and 'focus' what plays, so a
// scene is set up before it scrolls in and runs only on screen. Turning near on (a mount) goes through the page's
// mount queue (mountQueue.ts: one per frame, nearest first); turning it off is at once. While a page closes the
// queue is frozen and these changes are ignored, so nothing mounts or unmounts during the close.
const NEAR = '100% 0px';
const REACH = { near: NEAR, screen: '0px', focus: '0px' } as const;
// The project page fades in over the home page (1300ms open, global.css), so home
// motions stop only once it's fully opaque; uncovering takes effect at once.
const COVER_DELAY_MS = 1400;

// Greek site: the galleries live only in the open project page (#pd), which nothing covers; a piece inside
// [data-hold] (the live cover until it is shown over its still, island.jsx) counts as covered, so its clocks stay at 0.
// Only for playing: a held piece still mounts ('near'), it just doesn't run yet.
const isCovered = (element: Element, reach: string = 'focus') => reach !== 'near' && Boolean(element.closest('[data-hold]'));
// While a project opens or closes (projectTransition.ts), motions neither mount nor
// unmount: each holds its state until the transition ends, so no motion starts up
// while the shared image animates. The card the image is returning to is the one
// exception (data-project-returning): it mounts at the start of the close so it's
// ready when the image lands on it.
const isTransitioning = () => {
  const root = document.documentElement.classList;
  return root.contains('project-vt-open') || root.contains('project-vt-close');
};
const isReturning = (element: Element) => Boolean(element.closest('[data-project-returning]'));

// When a transition ends, held motions are released one at a time, starting shortly
// after it, so the ones that need to mount don't all start in the frame the transition finishes. Releases that change nothing
// don't take a turn.
export const RESUME_DELAY_MS = 250;
export const RESUME_STAGGER_MS = 80;
type Release = () => boolean;
let releases: Release[] = [];
let releaseTimer = 0;
function releaseNext() {
  releaseTimer = 0;
  while (releases.length) if (releases.shift()!()) break;
  if (releases.length) releaseTimer = window.setTimeout(releaseNext, RESUME_STAGGER_MS);
}
function queueRelease(release: Release) {
  if (!releases.includes(release)) releases.push(release);
  if (!releaseTimer) releaseTimer = window.setTimeout(releaseNext, RESUME_DELAY_MS);
}
const dropRelease = (release: Release) => { releases = releases.filter(queued => queued !== release); };

// 'focus': of the motions on screen, the ones the screen's middle line crosses play — or, when
// it crosses none, the nearest to it (and any as near, within FOCUS_SLACK px). The rest hold
// their frame until the page scrolls them to the middle.
const FOCUS_SLACK = 40;
const candidates = new Map<Element, (focused: boolean) => void>();
let focusFrame = 0;
function pickFocus() {
  focusFrame = 0;
  // Greek site (fahmi, Dec 2): while the magnifier has one of the page's visuals open (html.vz-open, its slot marked
  // data-vz-play by sections/visual-zoom.js), that visual plays (the copies on screen follow it) and nothing else
  // does: the rest of the page is under the dark.
  const zoomed = document.documentElement.classList.contains('vz-open') ? document.querySelector('[data-vz-play]') : null;
  if (zoomed) { candidates.forEach((set, element) => set(zoomed.contains(element))); return; }
  const middle = window.innerHeight / 2;
  const distances: [(focused: boolean) => void, number][] = [];
  let nearest = Infinity;
  candidates.forEach((set, element) => {
    // Ones that can't play anyway (under a project page, in the hidden Works tab) don't compete.
    if (isCovered(element) || element.closest('.works-panel[data-active="false"]')) return set(false);
    const { top, bottom } = element.getBoundingClientRect();
    const distance = top <= middle && bottom >= middle ? 0 : Math.min(Math.abs(top - middle), Math.abs(bottom - middle));
    nearest = Math.min(nearest, distance);
    distances.push([set, distance]);
  });
  for (const [set, distance] of distances) set(distance <= nearest + (nearest ? FOCUS_SLACK : 0));
}
const queueFocus = () => { if (!focusFrame) focusFrame = requestAnimationFrame(pickFocus); };
function watchFocus(element: Element, set: (focused: boolean) => void) {
  if (!candidates.size) {
    // Capturing, so a project page's own scrolling (.project-layer) is heard too.
    document.addEventListener('scroll', queueFocus, { capture: true, passive: true });
    window.addEventListener('resize', queueFocus);
  }
  candidates.set(element, set);
  queueFocus();
}
function unwatchFocus(element: Element) {
  if (!candidates.delete(element)) return;
  queueFocus();
  if (candidates.size) return;
  document.removeEventListener('scroll', queueFocus, { capture: true });
  window.removeEventListener('resize', queueFocus);
}

const noop = () => {};

export function useNearView(ref: RefObject<Element | null>, always = false, reach: keyof typeof REACH = 'near') {
  const [near, setNear] = useState(false);
  const [covered, setCovered] = useState(false);
  // Motions created mid-transition (the project page's gallery) start out held too.
  const [held, setHeld] = useState(isTransitioning);
  // A card in the hidden Works tab isn't live: it doesn't load until its tab is first
  // opened, and once loaded it pauses whenever its tab is hidden again.
  const [tabHidden, setTabHidden] = useState(false);
  const [focused, setFocused] = useState(reach !== 'focus');
  const live = useRef(false);
  // The latest values, for the release queue, which runs outside of rendering.
  const latest = useRef({ near, covered, held });
  latest.current = { near, covered, held };

  useEffect(() => {
    const element = ref.current;
    if (!element || always) return;
    const panel = element.closest<HTMLElement>('.works-panel');
    const syncTab = () => { setTabHidden(panel?.dataset.active === 'false'); queueFocus(); };
    syncTab();
    const panelWatch = new MutationObserver(syncTab);
    if (panel) panelWatch.observe(panel, { attributes: true, attributeFilter: ['data-active'] });
    const intersection = new IntersectionObserver(([entry]) => {
      const onScreen = entry?.isIntersecting ?? false;
      if (isFrozen()) return;
      cancelQueued(); cancelQueued = noop;
      if (onScreen && reach === 'near') cancelQueued = enqueue(() => flushSync(() => setNear(true)), () => distanceFromScreen(element));
      else setNear(onScreen);
      if (reach !== 'focus') return;
      if (onScreen) watchFocus(element, setFocused);
      else { unwatchFocus(element); setFocused(false); }
    }, {
      root: element.closest('#pd'),   // Greek site: the project page scrolls inside #pd
      rootMargin: REACH[reach],
    });
    let cancelQueued = noop;
    intersection.observe(element);
    let timer = 0;
    // Returns whether releasing mounts or unmounts the motion.
    const release: Release = () => {
      const { near: isNear, covered: isHidden } = latest.current;
      setHeld(false);
      return (isNear && !isHidden) !== live.current;
    };
    const update = () => {
      if (isTransitioning() && !isReturning(element)) {
        dropRelease(release);
        setHeld(true);
      } else if (latest.current.held) queueRelease(release);
      window.clearTimeout(timer);
      queueFocus();
      if (!isCovered(element, reach)) setCovered(false);
      else timer = window.setTimeout(() => setCovered(isCovered(element, reach)), COVER_DELAY_MS);
    };
    // Already covered on load (a project page opened directly): stop straight away.
    setCovered(isCovered(element, reach));
    setHeld(isTransitioning() && !isReturning(element));
    const cover = new MutationObserver(update);
    cover.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => {
      cancelQueued();
      panelWatch.disconnect();
      intersection.disconnect();
      unwatchFocus(element);
      cover.disconnect();
      window.clearTimeout(timer);
      dropRelease(release);
    };
  }, [ref, always, reach]);

  // During a transition keep the last value; take the new one once it ends.
  if (!held) live.current = near && focused && !covered && !tabHidden;
  return always || live.current;
}
