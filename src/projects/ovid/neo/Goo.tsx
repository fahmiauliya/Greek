import { CARD, LAUNCHER } from './layout';
import type { Morph } from './morph';

// Card outline from the Figma cartouche (cartouche.svg), in its own 444 × 678 space.
const CARTOUCHE = 'M44.8789 47.5195C44.8789 64.6797 40.9199 72.5996 31.6797 72.5996V599.96C31.6797 616.529 45.1111 629.96 61.6797 629.96H381.84C398.408 629.96 411.84 616.529 411.84 599.96V72.5996C402.6 72.5996 398.641 64.6797 398.641 47.5195C398.641 40.9199 393.359 36.96 385.439 38.2803C381.225 38.9824 378.504 37.4424 375.688 35.8467C373.213 34.4443 370.664 33 366.959 33H282.48C277.883 33 274.211 33.3975 271.131 33.7305C264.482 34.4492 260.59 34.8701 256.08 30.3594C248.16 21.1201 236.279 15.8398 221.76 15.8398C207.24 15.8398 195.359 21.1201 187.439 30.3594C182.93 34.8701 179.037 34.4492 172.389 33.7305C169.309 33.3975 165.637 33 161.039 33H76.5605C72.8555 33 70.3066 34.4443 67.832 35.8467C65.0156 37.4424 62.2949 38.9824 58.0801 38.2803C50.1602 36.96 44.8789 40.9199 44.8789 47.5195Z';
// The cartouche sits at (-31.68, -15.72) relative to the card box.
const CARTOUCHE_OFFSET = { x: -31.68, y: -15.72 };
// The goo only shows while the shape is small, so it is drawn in a box around
// the launcher (artboard pixels) rather than over the whole artboard: much cheaper.
const BOX = { x: 330, y: 370, w: 300, h: 350 };

/**
 * Liquid shape drawn while the card is small (start of the open, end of the
 * collapse): the launcher blob and the card outline, merged by a goo filter
 * (blur, then a hard alpha cut). The real card sits on top.
 */
export function Goo({ m }: { m: Morph }) {
  if (!m.goo) return null;
  const sx = m.w / CARD.w;
  const sy = m.h / CARD.h;
  return (
    <svg
      className="goo"
      style={{ left: BOX.x, top: BOX.y }}
      width={BOX.w}
      height={BOX.h}
      viewBox={`${BOX.x} ${BOX.y} ${BOX.w} ${BOX.h}`}
      aria-hidden
    >
      <defs>
        <filter id="goo" filterUnits="userSpaceOnUse" x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceGraphic" stdDeviation={m.gooBlur} />
          <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -11" />
        </filter>
      </defs>
      <g filter="url(#goo)" fill="#fff">
        <circle cx={LAUNCHER.cx} cy={LAUNCHER.cy} r={m.seedR} />
        <path
          d={CARTOUCHE}
          transform={`translate(${m.cx} ${m.cy}) scale(${sx} ${sy}) translate(${CARTOUCHE_OFFSET.x - CARD.w / 2} ${CARTOUCHE_OFFSET.y - CARD.h / 2})`}
        />
      </g>
    </svg>
  );
}
