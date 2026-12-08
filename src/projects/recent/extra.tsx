// (fahmi, Dec 8: "add this to recent work ... like compai") the three newer Recent pieces, opened full screen live as
// the other cards are (visual-zoom.js): his Space Signal Scan (Code Explore 3) and Liquid Transform Navigation (Code
// Explore 2) as their own code, each in a shadow root (its CSS kept as it is, nothing of it reaching the site; its
// fonts under their own names), and the 3D perfume page (Code Explore 14: a Blender render, no web code) as a light copy
// of his video. Each is its own shape; the room shows a still of its first frame (public/projects/recent-0N/cover-1715.webp).
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import type { ReactElement } from 'react';
import geistUrl from './liquid-nav/assets/fonts/geist-regular.woff2';

export const EXTRA_SHAPE: Record<string, [number, number]> = { 'space-signal': [1041, 780], 'liquid-nav': [593, 473], atelier: [1260, 900] };
export const EXTRA_BG: Record<string, string> = { 'space-signal': '#1c1c1c', 'liquid-nav': '#ebebeb', atelier: '#3c3c3c' };
// (fahmi, Dec 8: "zoom out so the view like that compai") the room shows Atelier's whole frame, smaller on its grey (as
// Compai's art at 0.89); it grows to its full size as it flies, the same var Compai's card follows
export const EXTRA_ART: Record<string, number> = { atelier: 0.861 };
const ATELIER = '/projects/recent-05/atelier-1600.mp4';

let fontsIn = false;
function fonts() {                                          // (a shadow root ignores @font-face: the document's, once. Inter: the site's latin cut, Ovid's)
  if (fontsIn) return; fontsIn = true;
  const s = document.createElement('style');
  s.textContent = `@font-face{font-family:'SSS Inter';src:url(/projects/recent-01/fonts/inter-latin-wght-normal.woff2) format('woff2');font-weight:100 900;font-display:swap}
@font-face{font-family:'LTN Geist';src:url(${geistUrl}) format('woff2');font-weight:400;font-display:swap}`;
  document.head.appendChild(s);
}

type Mounted = { ready: Promise<boolean>; start?(): void; unmount(): void };
async function react(host: HTMLElement, css: string, make: () => Promise<ReactElement>, family: string): Promise<Mounted> {
  fonts();
  const box = document.createElement('div'); box.style.cssText = 'position:absolute;inset:0'; host.appendChild(box);
  const sh = box.attachShadow({ mode: 'open' });
  const st = document.createElement('style'); st.textContent = css; sh.appendChild(st);
  const mountAt = document.createElement('div'); mountAt.style.cssText = 'position:absolute;inset:0;overflow:hidden'; sh.appendChild(mountAt);
  const el = await make();
  const root = createRoot(mountAt);
  flushSync(() => root.render(el));
  let gone = false;
  const ready = Promise.race([document.fonts.load(`400 14px ${family}`).then(() => true), new Promise<boolean>((r) => setTimeout(() => r(true), 1500))])
    .then(() => Promise.all([...sh.querySelectorAll('img')].map((im) => (im as HTMLImageElement).decode().catch(() => {}))))
    .then(() => new Promise<boolean>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(!gone)))));
  return { ready, unmount() { if (gone) return; gone = true; root.unmount(); box.remove(); } };
}

export async function mountExtra(id: string, host: HTMLElement): Promise<Mounted | null> {
  if (id === 'space-signal') {
    const css = (await import('./space-signal/styles.css?inline')).default;
    return react(host, css, async () => { const { SpaceSignalLive } = await import('./space-signal/SpaceSignalLive'); return <SpaceSignalLive />; }, "'SSS Inter'");
  }
  if (id === 'liquid-nav') {
    const css = [(await import('./liquid-nav/styles/tokens.css?inline')).default, (await import('./liquid-nav/styles/navigation.css?inline')).default, (await import('./liquid-nav/styles/preview.css?inline')).default].join('\n');
    return react(host, css, async () => { const { LiquidNavLive } = await import('./liquid-nav/LiquidNavLive'); return <LiquidNavLive />; }, "'LTN Geist'");
  }
  if (id === 'atelier') {
    const v = document.createElement('video');
    Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'auto', src: ATELIER });
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-label', 'Atelier, a 3D perfume product page');
    v.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;transform:scale(var(--recent-work-artwork-scale, 1))';
    host.appendChild(v);
    let gone = false;
    const ready = new Promise<boolean>((r) => {               // (its first frame in, held there: it plays from the still's frame at take-off)
      const t = setTimeout(() => r(false), 4000);
      v.addEventListener('loadeddata', () => { clearTimeout(t); v.pause(); v.currentTime = 0; requestAnimationFrame(() => r(!gone)); }, { once: true });
    });
    return { ready, start() { if (!gone) v.play().catch(() => {}); }, unmount() { if (gone) return; gone = true; v.pause(); v.removeAttribute('src'); v.load(); v.remove(); } };
  }
  return null;
}
