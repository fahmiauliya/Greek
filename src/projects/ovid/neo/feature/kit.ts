// Shared helpers for the chart motion (animate.ts and animate-v1.ts).
import type { SceneNode } from './Scene';
import { T } from './motion';

export type Pt = { x: number; y: number };
export type Layer = { node: SceneNode; el: SVGSVGElement & HTMLElement };

export const r3 = (v: number) => Math.round(v * 1000) / 1000;
export const scaleAt = (s: number, cx: number, cy: number) => `matrix(${r3(s)} 0 0 ${r3(s)} ${r3(cx * (1 - s))} ${r3(cy * (1 - s))})`;
export const scaleYAt = (s: number, by: number) => `matrix(1 0 0 ${r3(s)} 0 ${r3(by * (1 - s))})`;

/** Writes an attribute or style only when it changes, so holds cost nothing. */
export function writer() {
  const last = new WeakMap<Element, string>();
  return {
    attr(el: Element, v: string) { if (last.get(el) !== v) { el.setAttribute('transform', v); last.set(el, v); } },
    style(el: HTMLElement | SVGElement, prop: 'transform' | 'clipPath' | 'translate', v: string) {
      const k = `${prop}:${v}`;
      if (last.get(el) !== k) { (el.style as unknown as Record<string, string>)[prop] = v; last.set(el, k); }
    },
  };
}

/** Finds a direct child layer of the exhibit by name (JSON node and DOM element). */
export function layerOf(exNode: SceneNode, exEl: Element, name: string): Layer | null {
  const node = exNode.k?.find((k) => k.n === name);
  const el = exEl.querySelector<SVGSVGElement & HTMLElement>(`[data-name="${CSS.escape(name)}"]`);
  return node && el ? { node, el } : null;
}

/** The sub-paths of a split layer, with their centres in layer (cx, cy) and exhibit (ex, ey) coordinates. */
export function piecesOf(layer: { node: SceneNode; el: Element }) {
  return [...layer.el.querySelectorAll<SVGPathElement>('path[data-sub]')].map((p) => {
    const b = p.getBBox();
    return { p, b, cx: b.x + b.width / 2, cy: b.y + b.height / 2, ex: layer.node.x + b.x + b.width / 2, ey: layer.node.y + b.y + b.height / 2 };
  });
}

/** Delay for a middle-out wave across [a, b] (the middle starts first). */
export const middleOut = (x: number, a: number, b: number, spread = T.build.spread) => (spread * Math.abs(x - (a + b) / 2)) / ((b - a) / 2);

/** Finds the exhibit of a card (JSON node and DOM element). */
export function exhibitOf(cardEl: Element, card: SceneNode) {
  const win = card.k?.find((k) => k.n.startsWith('Window ('));
  const exNode = win?.k?.find((k) => k.n.startsWith('Exhibit'));
  const exEl = exNode && cardEl.querySelector(`[data-name="${CSS.escape(exNode.n)}"]`);
  return exNode && exEl ? { exNode, exEl } : null;
}
