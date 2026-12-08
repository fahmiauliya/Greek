// "Feature section / 1.3 Refined type" (Figma 1066:17697), 1440 × 1029.38.
// Every block is absolutely placed at its Figma position and carries its Figma layer name in
// data-name. Motion: the card strip steps right to left; the card in the middle opens its chart,
// loops it while it holds and closes it as it leaves (motion.ts clock, animate.ts charts).
// ?static=1 shows the still layout, ?v=1 the first version (animate-v1.ts).
import { useLayoutEffect, useRef } from 'react';
import { SceneLayer, type SceneNode } from './Scene';
import { InkMark } from './InkMark';
import { setupCard } from './animate';
import { CARDS, V1, steps, useLoop, visit } from './motion';
import cardsData from './cards.json';

const cards = cardsData as unknown as SceneNode[];

// x of each ticket inside the card row (gap 22.08). The row sits at x −457.08 on the
// artboard, so cards 1 and 7 start off-screen and card 2 and 6 are cut by the edges.
const CARD_X = [0, 339.46, 678.92, 1018.38, 1357.84, 1697.31, 2036.77];
const PITCH = CARD_X[6] / 6; // 339.46: card width 317.38 + gap 22.08

/** Card slot (in card widths) of card i when the strip has moved k steps left. Slot −1 is just
 *  off the left edge and slot 6 just off the right, so a card wraps round while hidden. */
function slotOf(i: number, k: number) {
  let s = (((i - k) % CARDS) + CARDS) % CARDS;
  if (s >= CARDS - 1) s -= CARDS;
  return s;
}

/** Slides the strip right to left one card per step and runs the chart motion inside the cards. */
function useCardMotion() {
  const slots = useRef<(HTMLDivElement | null)[]>([]);
  const drivers = useRef<(((t: number) => void) | null)[]>([]);
  useLayoutEffect(() => {
    drivers.current = slots.current.map((el, i) => (el ? setupCard(el, cards[i]) : null));
  }, []);
  useLoop((t) => {
    const k = steps(t);
    slots.current.forEach((el, i) => {
      if (el) el.style.translate = `${Math.round(slotOf(i, k) * PITCH * 1000) / 1000}px 0px`;
    });
    // v1 drivers read the loop time; the others read the time since their card reached the middle.
    drivers.current.forEach((d, i) => d?.(V1 ? t : visit(i, t)));
  });
  return slots;
}

function MenuIcon() {
  return (
    <svg data-name="icon/menu" width="16" height="16" viewBox="0 0 16 16" fill="none">
      <defs>
        <filter id="menuShadow" x="1.8" y="4.8" width="12.4" height="7.4" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceAlpha" stdDeviation="0.25" />
          <feOffset dy="0.5" />
          <feColorMatrix values="0 0 0 0 0.0431  0 0 0 0 0.0824  0 0 0 0 0.1255  0 0 0 0.55 0" />
          <feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <path filter="url(#menuShadow)" d="M3 5.5H13M3 10.5H13" stroke="white" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg data-name="Arrow" width="14" height="14" viewBox="0 0 14 14" fill="none">
      <path d="M4 10L10 4M10 9V4H5" stroke="#1F2B38" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Feature() {
  const slots = useCardMotion();
  return (
    <div className="artboard" data-name="Feature section / 1.3 Refined type">
      <div className="weave" data-name="Weave (tiled)" />

      <div className="title-row" data-name="Title">
        <h1 data-name="Inside the Archive">Inside the <InkMark>Archive</InkMark></h1>
      </div>

      <div className="feature-cards" data-name="Feature cards">
        <div className="card-row" data-name="Card row">
          {cards.map((card, i) => (
            <div
              key={card.n}
              className="card-slot"
              data-name={`Slot ${i + 1}`}
              ref={(el) => { slots.current[i] = el; }}
              style={{ translate: `${CARD_X[i]}px 0px` }}
            >
              <SceneLayer node={{ ...card, x: 0, y: 0 }} />
            </div>
          ))}
        </div>
        <p className="description" data-name="Description">
          <span>One archive for the history of data. Browse 297 milestones from the 1600s to today,</span>
          <span>follow them on a timeline, meet the people who drew the first charts, and ask Ovid</span>
          <span>where any method came from.</span>
        </p>
      </div>

      <div className="action-row" data-name="Action row">
        <div className="action-bar" data-name="Action bar">
          <div className="menu-btn" data-name="Menu button">
            <MenuIcon />
            <i className="inset" />
          </div>
          <div className="cta" data-name="CTA">
            <p>Open the archive</p>
            <div className="arrow-well" data-name="Arrow well">
              <ArrowIcon />
            </div>
            <i className="inset" />
          </div>
          <i className="inset" />
        </div>
      </div>
    </div>
  );
}
