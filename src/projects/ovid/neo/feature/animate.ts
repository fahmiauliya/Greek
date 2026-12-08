// Chart motion: only the card in the middle opens. When it lands there its chart builds, then
// keeps moving in a seamless loop while it holds, and closes as it slides away. Cards off the
// middle only slide: their frame, title and axes show, and their data stays closed.
//
// Each driver gets u, the time since its card landed in the middle (motion.ts visit; 0 = closed).
// Pieces are found by their Figma layer names, and split layers (Scene.tsx SPLIT) are moved one
// sub-path at a time. Nothing fades: things grow, draw, gather, swell or turn.
import type { SceneNode } from './Scene';
import { T, amb, crest, grow, level, out, swell } from './motion';
import { type Layer, type Pt, exhibitOf, layerOf, middleOut, piecesOf, r3, scaleAt, scaleYAt, writer } from './kit';

type Driver = (u: number) => void;
const TAU = 2 * Math.PI;

export function setupCard(cardEl: Element, card: SceneNode): Driver | null {
  const ex = exhibitOf(cardEl, card);
  if (!ex) return null;
  const { exNode, exEl } = ex;
  const w = writer();
  const L = (name: string) => layerOf(exNode, exEl, name);
  const all = (names: string[]) => names.map(L).filter(Boolean) as Layer[];
  const pin = (layers: Layer[], c: Pt) => { for (const { node, el } of layers) el.style.transformOrigin = `${c.x - node.x}px ${c.y - node.y}px`; };
  const name = exNode.n;
  const drivers: Driver[] = [];

  // Draws layers in along x with a clip edge at exhibit x = edge (px, never a fade).
  const reveal = (names: string[], from: number, to: number, delay: number) => {
    const layers = all(names);
    drivers.push((u) => {
      const edge = from + (to - from) * Math.min(1, level(u, delay, grow, 0.85));
      for (const { node, el } of layers) {
        w.style(el, 'clipPath', to > from
          ? `inset(-8px ${r3(Math.max(-8, node.x + node.w - edge))}px -8px -8px)`
          : `inset(-8px -8px -8px ${r3(Math.max(-8, edge - node.x))}px)`);
      }
    });
  };

  if (name.includes('van Langren')) {
    // Opens: estimates pop along the scale from the middle out, leaders grow up, names write up.
    // Loop: a wave runs along the scale; each estimate swells and its leader and name lift as it
    // passes. The compass needle sways.
    const [a, b] = [57.5, 221];
    const LIFT = 3;
    const bob = (u: number, x: number) => amb(u) * crest(u / 2.2 - (0.9 * (x - a)) / (b - a), 3);
    const est = L('Estimates');
    if (est) {
      const ps = piecesOf(est);
      drivers.push((u) => {
        for (const p of ps) w.attr(p.p, scaleAt(Math.max(0, level(u, middleOut(p.ex, a, b), swell, 0.6)) * (1 + 0.7 * bob(u, p.ex)), p.cx, p.cy));
      });
    }
    const lead = L('Leaders');
    if (lead) {
      const ps = piecesOf(lead);
      drivers.push((u) => {
        for (const p of ps) w.attr(p.p, scaleYAt(Math.max(0, level(u, middleOut(p.ex, a, b), grow, 0.6)) * (1 + (LIFT * bob(u, p.ex)) / p.b.height), lead.node.h));
      });
    }
    const names = (exNode.k ?? []).filter((k) => k.t === 'TEXT' && k.m && k.m[1] === -1);
    const nameEls = names.map((n) => ({ n, el: exEl.querySelector<HTMLElement>(`[data-name="${CSS.escape(n.n)}"]`) })).filter((x) => x.el);
    drivers.push((u) => {
      for (const { n, el } of nameEls) {
        const x = n.x + n.h / 2;
        const e = level(u, middleOut(x, a, b) + 0.1, grow, 0.6);
        w.style(el!, 'clipPath', `inset(-2px ${r3((1 - e) * 100)}% -2px -2px)`);
        w.style(el!, 'translate', `${n.x}px ${r3(n.y - LIFT * bob(u, x))}px`);
      }
    });
    const rose = all(['Rose light', 'Rose dark', 'Rose outline']);
    const rl = rose[0]?.node;
    pin(rose, rl ? { x: rl.x + rl.w / 2, y: rl.y + rl.h / 2 } : { x: 125.5, y: 114 });
    drivers.push((u) => {
      const deg = 9 * amb(u) * Math.sin((TAU * u) / 2.6);
      for (const { el } of rose) w.style(el, 'transform', `rotate(${r3(deg)}deg)`);
    });
  }

  if (name.includes('Minard')) {
    // Opens: the advance flows east to Moscow; the retreat and its temperatures come back west.
    // Loop: a current runs east through the advance hatch, and the temperature points swell in
    // turn from Moscow back west.
    reveal(['Advance', 'Advance hatch', 'Advance outline'], 22, 226.5, 0);
    reveal(['Retreat', 'Temperature', 'Temp points', 'Drop lines'], 230, 27.25, 0.2);
    const hatch = L('Advance hatch');
    if (hatch) {
      const ps = piecesOf(hatch);
      drivers.push((u) => {
        const k = amb(u);
        for (const p of ps) w.attr(p.p, scaleYAt(1 - 0.7 * k * crest(u / 1.6 - (2 * (p.ex - 22)) / 204.5, 4), p.cy));
      });
    }
    const pts = L('Temp points');
    if (pts) {
      const ps = piecesOf(pts);
      drivers.push((u) => {
        const k = amb(u);
        for (const p of ps) w.attr(p.p, scaleAt(1 + 0.9 * k * crest(u / 2 + (0.8 * (p.ex - 45)) / 180, 4), p.cx, p.cy));
      });
    }
  }

  if (name.includes('Playfair')) {
    // Opens: wheat bars rise from the baseline in a wave from the middle out; the wages line draws.
    // Loop: a slow swell rolls left to right through the bars, lifting each by up to 5 px.
    for (const nm of ['Wheat', 'Wheat outline']) {
      const lay = L(nm);
      if (!lay) continue;
      const ps = piecesOf(lay);
      drivers.push((u) => {
        const k = amb(u);
        for (const p of ps) {
          const lift = 5 * k * crest(u / 2 - (1.2 * (p.ex - 26)) / 195, 2);
          w.attr(p.p, scaleYAt(Math.max(0, level(u, middleOut(p.ex, 26, 221), swell)) * (1 + lift / Math.max(1, p.b.height)), lay.node.h));
        }
      });
    }
    reveal(['Wages area', 'Wages'], 27.75, 211.75, 0.1);
  }

  if (name.includes('Nightingale')) {
    // Opens: each month's wedges grow out from the centre, sweeping clockwise from April.
    // Loop: a swell travels clockwise round the months.
    const c = { x: 125.5, y: 170.25 };
    const apr = exNode.k?.find((k) => k.t === 'TEXT' && k.n === 'APR');
    const a0 = apr ? Math.atan2(apr.y + apr.h / 2 - c.y, apr.x + apr.w / 2 - c.x) : Math.PI;
    // Every piece of one month (fill, hatch, outline) shares the month's turn, so they move as one.
    const monthOf = (x: number, y: number) => {
      const f = (Math.atan2(y - c.y, x - c.x) - a0) / TAU;
      return (Math.round((f - Math.floor(f)) * 12) % 12) / 12;
    };
    const monthScale = (u: number, k: number, f: number) => Math.max(0, level(u, 0.45 * f, swell, 0.7)) * (1 + 0.09 * k * crest(f - u / 2.2, 3));
    const dis = L('Disease');
    const wedges = dis ? piecesOf(dis).map((p) => ({ ...p, f: monthOf(p.ex, p.ey) })) : [];
    for (const nm of ['Disease', 'Disease outline', 'Other causes', 'Wounds', 'Wounds outline']) {
      const lay = L(nm);
      if (!lay) continue;
      const lc = { x: c.x - lay.node.x, y: c.y - lay.node.y };
      const ps = piecesOf(lay).map((p) => ({ ...p, f: monthOf(p.ex, p.ey) }));
      drivers.push((u) => {
        const k = amb(u);
        for (const p of ps) w.attr(p.p, scaleAt(monthScale(u, k, p.f), lc.x, lc.y));
      });
    }
    // Each hatch line crosses several months, so every disease wedge gets its own copy of the
    // hatch, clipped to that wedge, and the copy moves with its wedge.
    const hatch = L('Disease hatch');
    const g0 = hatch?.el.querySelector('g');
    if (hatch && dis && g0) {
      hatch.el.querySelectorAll('[data-copy]').forEach((n) => n.remove()); // a hot reload runs this again
      const lines = [...g0.querySelectorAll<SVGPathElement>('path[data-sub]')];
      const NS = 'http://www.w3.org/2000/svg';
      const uid = Math.random().toString(36).slice(2, 8);
      const defs = document.createElementNS(NS, 'defs');
      defs.setAttribute('data-copy', '');
      hatch.el.insertBefore(defs, g0);
      const lc = { x: c.x - hatch.node.x, y: c.y - hatch.node.y };
      const copies = wedges.map((q, j) => {
        const clip = document.createElementNS(NS, 'clipPath');
        clip.id = `hatch-${uid}-${j}`;
        const shape = document.createElementNS(NS, 'path');
        shape.setAttribute('d', q.p.getAttribute('d') ?? '');
        shape.setAttribute('transform', `translate(${r3(dis.node.x - hatch.node.x)} ${r3(dis.node.y - hatch.node.y)})`);
        clip.appendChild(shape);
        defs.appendChild(clip);
        const g = document.createElementNS(NS, 'g');
        g.setAttribute('data-copy', '');
        const inner = document.createElementNS(NS, 'g');
        inner.setAttribute('clip-path', `url(#${clip.id})`);
        for (const l of lines) {
          const d = document.createElementNS(NS, 'path');
          d.setAttribute('d', l.getAttribute('d') ?? '');
          inner.appendChild(d);
        }
        g.appendChild(inner);
        g0.appendChild(g);
        return { g, f: q.f };
      });
      for (const l of lines) l.style.display = 'none';
      drivers.push((u) => {
        const k = amb(u);
        for (const q of copies) w.attr(q.g, scaleAt(monthScale(u, k, q.f), lc.x, lc.y));
      });
    }
  }

  if (name.includes('Snow')) {
    // Opens: deaths appear as a ripple spreading out from the Broad Street pump.
    // Loop: the pump pulses and sends ripples out; each death swells as a ripple passes.
    const pump = { x: 125.5, y: 161.25 };
    const RIP = 1.5;
    const deaths = L('Deaths');
    if (deaths) {
      const ps = piecesOf(deaths);
      const far = Math.max(...ps.map((p) => Math.hypot(p.ex - pump.x, p.ey - pump.y)));
      const qs = ps.map((p) => ({ ...p, d: Math.hypot(p.ex - pump.x, p.ey - pump.y) / far }));
      drivers.push((u) => {
        const k = amb(u);
        for (const p of qs) w.attr(p.p, scaleAt(Math.max(0, level(u, 0.45 * p.d, swell, 0.55)) * (1 + 0.75 * k * crest(u / RIP - 2 * p.d, 6)), p.cx, p.cy));
      });
    }
    const halo = all(['Broad St halo', 'Broad St rings']);
    pin(halo, pump);
    drivers.push((u) => {
      const s = Math.max(0, level(u, 0, swell)) * (1 + 0.3 * amb(u) * crest(u / RIP, 6));
      for (const { el } of halo) w.style(el, 'transform', `scale(${r3(s)})`);
    });
  }

  if (name.includes('Galton')) {
    // Opens: families gather out of the mean into their cloud, the ellipses open, and the
    // regression line swings down from "equal heights" to its 0.65 slope.
    // Loop: a pulse runs out from the mean through the families, and the ellipses breathe.
    const GP = 1.8;
    const ell = L('Ellipses');
    const c = ell ? { x: ell.node.x + ell.node.w / 2, y: ell.node.y + ell.node.h / 2 } : { x: 139.5, y: 162.4 };
    const fam = L('Families');
    if (fam) {
      const m = { x: c.x - fam.node.x, y: c.y - fam.node.y };
      const ps = piecesOf(fam);
      const far = Math.max(...ps.map((p) => Math.hypot(p.ex - c.x, p.ey - c.y)));
      const qs = ps.map((p) => ({ ...p, r: Math.hypot(p.ex - c.x, p.ey - c.y) / far }));
      drivers.push((u) => {
        const k = amb(u);
        for (const p of qs) {
          const e = level(u, 0.3 * p.r, out, 0.8);
          const b = k * crest(u / GP - 1.6 * p.r, 4);
          const s = e * (1 + 0.6 * b); // dot size
          const rf = e * (1 + 0.06 * b); // distance from the mean
          const X = m.x + (p.cx - m.x) * rf;
          const Y = m.y + (p.cy - m.y) * rf;
          w.attr(p.p, `matrix(${r3(s)} 0 0 ${r3(s)} ${r3(X - s * p.cx)} ${r3(Y - s * p.cy)})`);
        }
      });
    }
    if (ell) {
      pin([ell], c);
      drivers.push((u) => {
        const s = Math.max(0, level(u, 0.1, swell)) * (1 + 0.035 * amb(u) * Math.sin((TAU * u) / GP));
        w.style(ell.el, 'transform', `scale(${r3(s)})`);
      });
    }
    const reg = all(['Regression']);
    pin(reg, { x: 131.63, y: 167.48 });
    drivers.push((u) => {
      const deg = -12.08 * (1 - level(u, 0.15, swell, 0.8));
      for (const { el } of reg) w.style(el, 'transform', `rotate(${r3(deg)}deg)`);
    });
  }

  if (name.includes('Ovid')) {
    // Loop: the bead ring turns while the card is in the middle, speeding up after landing and
    // settling as it leaves. Each visit turns exactly 5 beads (30°), so the ring always rests
    // in the same place.
    const o = L('Outer ring')?.node;
    const ring = o ? { x: o.x + o.w / 2, y: o.y + o.h / 2 } : { x: 125.57, y: 138 };
    const beads = L('Beads');
    if (beads) {
      pin([beads], ring);
      const N = 600;
      const cum = new Float64Array(N + 1);
      for (let j = 1; j <= N; j++) cum[j] = cum[j - 1] + (amb(((j - 0.5) / N) * T.period) * T.period) / N;
      const per = 30 / (cum[N] || 1);
      drivers.push((u) => {
        const x = (u / T.period) * N;
        const j = Math.min(N - 1, Math.floor(x));
        const turned = cum[j] + (cum[j + 1] - cum[j]) * (x - j);
        w.style(beads.el, 'transform', `rotate(${r3(turned * per)}deg)`);
      });
    }
  }

  return (u) => { for (const d of drivers) d(u); };
}
