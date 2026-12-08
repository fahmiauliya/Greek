// Gooey open / collapse of the chat card, as a pure function of loop time.
// Open: the launcher swells into a small liquid blob that grows into the card,
// easing to a stop with no bounce. The real card (with its content) takes over
// while the shape is still small, so it never shows as a big blank slab.
// Collapse: the card shrinks back toward the launcher as its content fades,
// turns liquid once it is small, is absorbed, and the launcher eases back.
// The card grows from and shrinks to its bottom-right corner, so its right and
// bottom edges never pass their resting place (the panel padding stays intact).

import { CARD, LAUNCHER } from './layout';
import { T, clamp01, ease, lerp, prog } from './timeline';

/** Damped spring step response (0 → 1). freq in Hz; damping < 1 overshoots. */
export function spring(t: number, freq: number, damping: number) {
  if (t <= 0) return 0;
  const w = 2 * Math.PI * freq;
  if (damping >= 1) return 1 - Math.exp(-w * t) * (1 + w * t);
  const wd = w * Math.sqrt(1 - damping * damping);
  return 1 - Math.exp(-damping * w * t) * (Math.cos(wd * t) + ((damping * w) / wd) * Math.sin(wd * t));
}

export const CARD_CENTER = { x: CARD.x + CARD.w / 2, y: CARD.y + CARD.h / 2 };
const SEED = LAUNCHER.r * 2;
const CARD_RIGHT = CARD.x + CARD.w;
const CARD_BOTTOM = CARD.y + CARD.h;

/** The goo layer is only used while the card is smaller than this (0 = launcher size, 1 = full card). */
const GOO_UNTIL = 0.34;
/** Real card fades in over the goo between these sizes (and out again on collapse). */
const SWAP = [0.2, 0.32] as const;
/** Collapse: how long the card takes to shrink into the launcher. */
const SHRINK = 0.36;

export type Morph = {
  /** Card centre and size, in artboard pixels. */
  cx: number;
  cy: number;
  w: number;
  h: number;
  /** Goo layer is drawn (only while the shape is small, around the launcher). */
  goo: boolean;
  /** Blur of the goo filter: high while liquid, low as it firms up. */
  gooBlur: number;
  /** Real card (cartouche) opacity. */
  cardOpacity: number;
  /** Card content opacity (fades out on collapse; the open fade-in is per element). */
  contentOpacity: number;
  /** Launcher button: opacity and scale. */
  launcherOpacity: number;
  launcherScale: number;
  /** Radius of the launcher's blob in the goo layer. */
  seedR: number;
};

/** Card transform that matches the morph, for an element with origin at its centre. */
export const cardTransform = (m: Morph) =>
  `translate(${m.cx - CARD_CENTER.x}px, ${m.cy - CARD_CENTER.y}px) scale(${m.w / CARD.w}, ${m.h / CARD.h})`;

const smooth = (x: number) => x * x * (3 - 2 * x);
const inQuad = (x: number) => x * x;

/**
 * Curves from the DialKit timeline (the Expand and Collapse clips). When given, they
 * replace the built-in curves: `open` / `close` are the size progress (0 → 1, may
 * overshoot with a bouncy spring) and `closeDuration` is how long the collapse takes.
 */
export type MorphCurves = { open?: number; close?: number; closeDuration?: number };

/** Default curves, matching the DialKit defaults in main.tsx. */
export const openCurve = (u: number) => spring(u, 2.2, 1);
export const closeCurve = (v: number, duration = SHRINK) => inQuad(prog(v, 0, duration));

export function cardMorph(t: number, curves: MorphCurves = {}): Morph {
  const closed: Morph = {
    cx: LAUNCHER.cx, cy: LAUNCHER.cy, w: SEED, h: SEED,
    goo: false, gooBlur: 0, cardOpacity: 0, contentOpacity: 1, launcherOpacity: 1, launcherScale: 1, seedR: LAUNCHER.r,
  };

  if (t < T.collapse) {
    if (t < T.open) return closed;
    const u = t - T.open;
    // Critically damped: eases in to the final size with no overshoot.
    const p = curves.open ?? openCurve(u);
    const k = Math.min(1, p);
    const sink = ease.outCubic(prog(u, 0, 0.09));
    const w = lerp(SEED, CARD.w, p);
    const h = lerp(SEED, CARD.h, p);
    return {
      // right / bottom edges never pass their resting place: any overshoot grows up and left
      cx: Math.min(CARD_RIGHT, lerp(LAUNCHER.cx + SEED / 2, CARD_RIGHT, p)) - w / 2,
      cy: Math.min(CARD_BOTTOM, lerp(LAUNCHER.cy + SEED / 2, CARD_BOTTOM, p)) - h / 2,
      w,
      h,
      goo: k < GOO_UNTIL,
      gooBlur: lerp(10, 4, clamp01(k / GOO_UNTIL)),
      cardOpacity: smooth(clamp01((k - SWAP[0]) / (SWAP[1] - SWAP[0]))),
      contentOpacity: 1,
      // the launcher melts into the blob
      launcherOpacity: 1 - sink,
      launcherScale: lerp(1, 0.7, sink),
      // the launcher's blob is drawn up into the card as it grows
      seedR: LAUNCHER.r * lerp(1, 0.2, smooth(clamp01(k / GOO_UNTIL))),
    };
  }

  const v = t - T.collapse;
  // Accelerating pull into the launcher, no gather or overshoot.
  const shrink = curves.closeDuration ?? SHRINK;
  const q = curves.close ?? closeCurve(v, shrink);
  const k = Math.min(1, 1 - q); // how big the card still is
  const pop = v - shrink; // launcher comes back as the blob lands in it
  const back = pop <= 0 ? 0.75 : lerp(0.75, 1, spring(pop, 3, 1));
  const end = SEED * 0.6;
  const w = lerp(CARD.w, end, q);
  const h = lerp(CARD.h, end, q);
  return {
    cx: Math.min(CARD_RIGHT, lerp(CARD_RIGHT, LAUNCHER.cx + end / 2, q)) - w / 2,
    cy: Math.min(CARD_BOTTOM, lerp(CARD_BOTTOM, LAUNCHER.cy + end / 2, q)) - h / 2,
    w,
    h,
    goo: k < GOO_UNTIL + 0.02 && pop < 0.14,
    gooBlur: lerp(10, 4, clamp01(k / GOO_UNTIL)),
    cardOpacity: smooth(clamp01((k - SWAP[0]) / (SWAP[1] - SWAP[0]))),
    // content shrinks with the card and is gone just as it turns liquid
    contentOpacity: 1 - ease.inOutSine(prog(v, 0.04, 0.26)),
    launcherOpacity: ease.outCubic(prog(pop, -0.02, 0.1)),
    launcherScale: back,
    // the launcher's blob re-forms as the card is absorbed
    seedR: LAUNCHER.r * (pop <= 0 ? lerp(0.3, 0.75, smooth(clamp01(1 - k / GOO_UNTIL))) : back),
  };
}
