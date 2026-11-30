import type { CSSProperties } from 'react';
import { ease, useOn } from '../kit';
import { Cta, Hero, Value, SITE_W, HERO_H, VALUE_H, CTA_H } from '../site/AveaSite';

// Three pages of the website (fahmi's "Avea · story v2" 404:18540, 1320 x 530): the site's sections side by side as a
// strip of pages at 0.793x, the contact footer cut by the left edge, the hero whole in the middle, the value section
// cut by the right edge. Once on screen they rise into place one after another; then they rest.
const K = 555.14 / SITE_W, GAP = 31.2, TOP = 80;
const PAGES = [
  { x: 375 - 555.14, h: CTA_H, El: Cta },
  { x: 406.2, h: HERO_H, El: Hero },
  { x: 406.2 + 555.14 + GAP, h: VALUE_H, El: Value },
];

export default function SitePages() {
  const on = useOn(100);
  return (
    <div className="av" style={{ position: 'relative', width: 1320, height: 530, overflow: 'hidden', background: '#dcdadb' }}>
      {PAGES.map(({ x, h, El }, i) => (
        <div key={i} style={{ position: 'absolute', left: x, top: TOP, width: 555.14, height: h * K, overflow: 'hidden',
          opacity: on ? 1 : 0, transform: on ? 'none' : 'translateY(14px)', transition: ease(['opacity', 'transform'], 1000, 120 + i * 160) } as CSSProperties}>
          <div style={{ width: SITE_W, height: h, transform: `scale(${K})`, transformOrigin: '0 0' }}><El /></div>
        </div>
      ))}
    </div>
  );
}
