// Dev only (archive/avea-preview.html, never built): one Avea scene alone at its design size, 1:1, for comparing with its
// Figma frame. ?v=1 (a story visual by id) or ?v=cover.
import { createRoot } from 'react-dom/client';
import { Suspense, lazy } from 'react';
import { aveaVisuals } from './aveaData';
import { AveaCoverScene, COVER_SIZE } from './cover/AveaCover';
import './avea.css';

const SCENES: Record<string, () => Promise<{ default: React.ComponentType }>> = {
  '1': () => import('./content-01/MarketSlide'), '2': () => import('./content-02/Partners'), '3': () => import('./content-03/SitePages'),
  '5': () => import('./content-05/Billboard'), '6': () => import('./content-06/Poster'), '8': () => import('./content-08/Contact'),
  '9': () => import('./content-09/Label'), '10': () => import('./content-10/ValueSection'), '11': () => import('./content-11/Foundation'),
};
const id = new URLSearchParams(location.search).get('v') || 'cover';
const root = createRoot(document.getElementById('root')!);
if (id === 'cover') root.render(<div style={{ width: COVER_SIZE[0], height: COVER_SIZE[1] }}><AveaCoverScene /></div>);
else {
  const v = aveaVisuals.find((x) => x.id === id)!;
  const Body = lazy(SCENES[id]);
  root.render(<div id="scene" style={{ width: v.width, height: v.height, position: 'relative', overflow: 'hidden', background: v.background }}><Suspense fallback={null}><Body /></Suspense></div>);
}
