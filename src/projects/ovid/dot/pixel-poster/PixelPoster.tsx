import { useCallback, useEffect, useRef } from 'react';
import { useDialKitController } from 'dialkit';
import { DotRenderer, Cell, type Tones } from '../dot/renderer';
import { calibrate } from '../dot/calibrate';
import { startStepper, reduced, note } from '../dot/stepper';
import type { Grid } from '../dot/dots';
import { makeMantaSubject } from '../manta/subject';
import type { MantaValues } from '../manta/geometry';
import { SEQUENCE_PANEL } from '../sequence/dial';
import { PANEL } from '../bird/dial';
import { saveToFile } from '../bird/tuning';
import { unit } from '../sky/noise';
import { DuotoneTexture, TEXEL } from './texture';
import { PIXEL_ID, PIXEL_PANEL, type PixelValues } from './dial';
import './pixel-poster.css';

/*
 * <PixelPoster />: a 4:5 poster, paper above a photo panel, with the manta from the dot sequence swum through it
 * as square cells in the "photo through pixels" style: inside the manta every cell is a solid block of the photo's
 * duotone with a centre pip in the opposite tone (inverted to white blocks with photo-coloured pips in the panel),
 * a few hollow white cells that move every second or so, and a halo of lone pips around the edge. The photo is a
 * dummy texture made in code (texture.ts), drifting slowly, with a directional blur and glitch-like smear bands.
 * The manta is the sequence's own subject with its own swim, rendered to the hidden target and read back per cell
 * as everywhere else; here it also glides along a slow loop that crosses the split, so the cells change style as it
 * passes. Everything steps at the update rate; nothing moves between updates and nothing animates opacity.
 */
export const PIXEL_FRAME = { width: 1080, height: 1350 };
const TONES: Tones = { empty: PANEL.Tone.emptyLight[0], light: PANEL.Tone.light[0], mid: PANEL.Tone.mid[0], dark: PANEL.Tone.dark[0] };
const LIGHT_ANGLE = PANEL.Tone.lightAngle[0];
/** The manta's swim, the Dot Sequence panel's Manta defaults (the saved tuning applied): the same motion as in the sequence. */
const MANTA: MantaValues = Object.fromEntries(Object.entries(SEQUENCE_PANEL.Manta).map(([key, slider]) => [key, (slider as number[])[0]])) as MantaValues;
const CYCLES = 2.375;                                  // the span the calibration samples, in wave cycles (as the sequence does)
const HALO_GREY = { near: '#3A3A33', far: '#C8C8C0' }; // the top zone's halo pips, lighter with distance
const HALO_PIP = 20;                                   // the farthest halo pip, % of the cell (the nearest is the Grid pip)
const MID_TONE = { low: .35, high: .6 };               // the photo panel's cells that keep the duotone
const HOLLOW_EPOCH = { min: .8, max: 1.5 };            // seconds between the hollow cells moving
const TEXTURE_SEED = 7;
const hexToRgb = (color: string) => [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16));
const lerpHex = (a: string, b: string, t: number) => `rgb(${hexToRgb(a).map((v, i) => Math.round(v + (hexToRgb(b)[i] - v) * t)).join(' ')})`;

declare global { interface Window { __pixelPoster?: { time: () => number; seek: (seconds: number) => void; pause: () => void; play: () => void; step: () => void; playing: () => boolean; stats: () => { updates: number; identical: number } } } }

/** The manta's place on its loop: a narrow ellipse along the diagonal, upper right (paper) to lower left (photo) and back; % of the frame, right and up. */
function pathAt(phase: number, size: number, splitUp: number) {
  const theta = phase * Math.PI * 2, u = Math.cos(theta), v = Math.sin(theta) * .25;
  return { x: size * (u * .5 - v * .6), y: splitUp + size * (u * .7 + v * .4) };
}

export function PixelPoster() {
  const root = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const latest = useRef<PixelValues | null>(null);
  const dirty = useRef(true), transport = useRef({ paused: false, stepOnce: false });
  const onAction = useCallback((path: string) => {
    if (path.endsWith('.pause')) { transport.current.paused = !transport.current.paused; dirty.current = true; }
    else if (path.endsWith('.step')) { transport.current.paused = true; transport.current.stepOnce = true; dirty.current = true; }
    else if (path.endsWith('.saveToFile')) saveToFile().then(() => note('Save to file', 'Saved')).catch(error => note('Save to file', `Save failed: ${error instanceof Error ? error.message : error}`));
  }, []);
  const dial = useDialKitController('Pixel Poster', PIXEL_PANEL, { id: PIXEL_ID, persist: true, onAction });
  latest.current = dial.values;
  const signature = JSON.stringify(dial.values);
  useEffect(() => { dirty.current = true; }, [signature]);

  useEffect(() => {
    const renderer = new DotRenderer(), manta = makeMantaSubject(), texture = new DuotoneTexture();
    const values = () => latest.current!;
    let t = 0, calibrated = false, epoch = 0, epochEnd = 0, updates = 0, identical = 0, before: Uint8Array | null = null;
    let dist = new Uint8Array(0);
    const seek = (seconds: number) => { t = seconds; manta.seek(t, MANTA); dirty.current = true; };
    window.__pixelPoster = { time: () => t, seek, pause: () => { transport.current.paused = true; }, play: () => { transport.current.paused = false; dirty.current = true; }, step: () => { transport.current.paused = true; transport.current.stepOnce = true; dirty.current = true; }, playing: () => !transport.current.paused, stats: () => ({ updates, identical }) };

    /** The halo's distance field: 0 inside the manta, 1 … `width` for the rings outside it (8-neighbour, one ring a pass), 255 beyond. */
    const rings = (cells: Uint8Array, grid: Grid, width: number) => {
      const { cols, rows } = grid;
      if (dist.length !== cells.length) dist = new Uint8Array(cells.length);
      for (let k = 0; k < cells.length; k++) dist[k] = cells[k] === Cell.Empty ? 255 : 0;
      for (let d = 1; d <= width; d++) {
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
          const k = r * cols + c;
          if (dist[k] !== 255) continue;
          let near = false;
          for (let dr = -1; dr <= 1 && !near; dr++) for (let dc = -1; dc <= 1; dc++) {
            const rr = r + dr, cc = c + dc;
            if (rr < 0 || rr >= rows || cc < 0 || cc >= cols) continue;
            if (dist[rr * cols + cc] === d - 1) { near = true; break; }
          }
          if (near) dist[k] = 254;
        }
        for (let k = 0; k < dist.length; k++) if (dist[k] === 254) dist[k] = d;
      }
      return dist;
    };

    const stop = startStepper({
      element: root.current!, canvas: canvas.current!, dirty,
      rate: () => values().Motion.updateRate,
      columns: () => values().Grid.columns,
      grid: g => { if (renderer.cols !== g.cols || renderer.rows !== g.rows) { renderer.grid(g.cols, g.rows); calibrated = false; } },
      tick: (ctx, grid) => {
        const v = values(), still = reduced.matches, rate = v.Motion.updateRate, step = 1 / rate;
        const { width, height } = grid;
        if (!still) {
          if (transport.current.paused && !transport.current.stepOnce) return;   // paused: the canvas stays as it is
          transport.current.stepOnce = false;
          t += step;
        } else t = v.Motion.pathSpeed * .25;                                     // reduced motion: the still frame, the manta crossing the split
        // The manta: calibrated once per grid (its whole swim fits the frame), sized, placed on its path, posed.
        const splitUp = 50 - v.Layout.split;                                      // the split line, % of the height above the centre
        const place = v.Motion.crossZones ? pathAt(t / v.Motion.pathSpeed, v.Motion.pathSize, splitUp) : { x: 0, y: splitUp };
        if (!calibrated) { calibrated = true; manta.studio.nudge(0, 0); manta.studio.size(1); const c = calibrate(manta, renderer, grid, TONES, LIGHT_ANGLE, MANTA.waveDuration * CYCLES, time => manta.seek(time, MANTA)); manta.studio.calibrate(c); manta.seek(t, MANTA); }
        manta.studio.size(v.Motion.mantaSize);
        manta.studio.nudge(place.x, place.y);
        if (still) manta.seek(t, MANTA); else manta.update(t, step, MANTA);
        const cells = renderer.render(manta, TONES, LIGHT_ANGLE);
        // The photo: regenerated only when its dials change; it drifts by the pan.
        texture.update({ width, height, scale: v.Texture.scale, blur: v.Texture.blur, blurAngle: v.Texture.blurAngle, colors: { deep: v.Color.deep, dark: v.Color.dark, light: v.Color.light }, seed: TEXTURE_SEED });
        const pan = still ? 0 : (t * v.Texture.panSpeed) % width;
        const split = Math.round(height * v.Layout.split / 100), margin = Math.round(width * v.Layout.margin / 100);
        // The hollow cells move to new cells every 0.8–1.5 s (a new epoch, seeded).
        if (!still) { while (t >= epochEnd) { epoch++; epochEnd += HOLLOW_EPOCH.min + (HOLLOW_EPOCH.max - HOLLOW_EPOCH.min) * unit(epoch); } }
        const hollowOf = (c: number, r: number) => unit(c * 7919 + r * 104729 + epoch * 15485863) * 100 < v.Grid.hollow;

        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = v.Color.paper; ctx.fillRect(0, 0, width, height);
        // The photo panel: the texture at poster scale, twice for the wrap, under the smear bands, with the white margin on its left.
        ctx.save(); ctx.beginPath(); ctx.rect(margin, split, width - margin, height - split); ctx.clip();
        ctx.imageSmoothingEnabled = true;
        const tw = texture.cols * TEXEL, th = texture.rows * TEXEL;
        ctx.drawImage(texture.canvas, -pan, 0, tw, th); ctx.drawImage(texture.canvas, tw - pan, 0, tw, th);
        // Smear bands: on the right half, each a single texel column stretched sideways, sliding and breathing with the clock.
        ctx.imageSmoothingEnabled = false;
        const bands = Math.round(v.Smear.count), panelH = height - split;
        for (let b = 0; b < bands; b++) {
          const time = still ? 0 : t * v.Smear.speed;
          const y0 = split + panelH * ((((b + .5) / bands + .35 * Math.sin(time * .17 + b * 2.1) / bands) % 1 + 1) % 1);
          const lo = Math.min(v.Smear.minRows, v.Smear.maxRows), hi = Math.max(v.Smear.minRows, v.Smear.maxRows);
          const rowsTall = lo + (hi - lo) * (.5 + .5 * Math.sin(time * .23 + b * 1.7));            // breathes between the two heights
          const h = Math.round(rowsTall * grid.cell), x0 = Math.round(width * (.5 + .5 * (1 - v.Smear.intensity) * (.5 + .5 * Math.sin(time * .11 + b))));
          const w = width - x0, sx = ((Math.floor((x0 + pan) / TEXEL) % texture.cols) + texture.cols) % texture.cols;
          const sy = Math.max(0, Math.min(texture.rows - 1, Math.floor(y0 / TEXEL))), sh = Math.max(1, Math.min(texture.rows - sy, Math.round(h / TEXEL)));
          if (w > 0 && v.Smear.intensity > 0) ctx.drawImage(texture.canvas, sx, sy, 1, sh, x0, Math.round(y0), w, h);
        }
        ctx.restore();
        // The cells. Inside the manta: blocks with pips; around it: the halo of pips.
        const halo = rings(cells, grid, Math.round(v.Grid.halo));
        const pipPct = v.Grid.pip, cell = grid.cell, ox = grid.ox, oy = grid.oy;
        const edge = (i: number, o: number) => Math.round(o + i * cell);
        const pip = (cx: number, cy: number, pct: number, color: string) => { const s = Math.max(1, Math.round(cell * pct / 100)); ctx.fillStyle = color; ctx.fillRect(Math.round(cx - s / 2), Math.round(cy - s / 2), s, s); };
        for (let r = 0; r < grid.rows; r++) for (let c = 0; c < grid.cols; c++) {
          const k = r * grid.cols + c, d = halo[k];
          if (d === 255) continue;
          const x0 = edge(c, ox), x1 = edge(c + 1, ox), y0 = edge(r, oy), y1 = edge(r + 1, oy), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
          const bottom = cy >= split, lum = texture.lumAt(cx + pan, cy), tone = texture.color(lum), darkCell = lum < .5;
          if (d === 0) {
            if (hollowOf(c, r)) { ctx.fillStyle = v.Color.white; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); pip(cx, cy, pipPct, v.Color.deep); }
            else if (!bottom || (lum >= MID_TONE.low && lum <= MID_TONE.high)) { ctx.fillStyle = tone; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); pip(cx, cy, pipPct, darkCell ? v.Color.light : v.Color.deep); }
            else { ctx.fillStyle = v.Color.white; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); pip(cx, cy, pipPct, tone); }
          } else {
            const f = Math.max(0, Math.min(1, (d - 1) / 2)), size = pipPct + (HALO_PIP - pipPct) * f;
            pip(cx, cy, size, bottom ? v.Color.white : lerpHex(HALO_GREY.near, HALO_GREY.far, f));
          }
        }
        // Two updates alike is a bug (the manta must move every update); counted for the probes.
        updates++;
        if (before && before.length === cells.length && before.every((x, i) => x === cells[i])) { identical++; if (!still) console.warn('PixelPoster: identical grids at', t.toFixed(3)); }
        before = cells.slice();
        if (!still) dirty.current = true;                                        // the next tick draws the next step
      },
      shown: on => { if (on) dirty.current = true; },
      motion: () => { dirty.current = true; },
    });
    return () => { stop(); manta.dispose(); renderer.dispose(); delete window.__pixelPoster; };
  }, []);

  const v = dial.values, lines = (text: string) => text.split('/').map(s => s.trim()).filter(Boolean).join('\n');
  const style = { '--pp-margin': '2%', '--pp-split': `${v.Layout.split}%`, '--pp-size': `${(PIXEL_FRAME.height * v.Layout.textSize / 100).toFixed(2)}px`, '--pp-gap': '1.5%' } as React.CSSProperties;
  return <div ref={root} className="pixel-poster" role="img" aria-label="Animated poster: a manta ray as square photo cells crossing from paper into a photo panel" style={style}>
    <canvas ref={canvas} aria-hidden="true" />
    <p className="pp-text pp-text--top">{lines(v.Layout.textTop)}</p>
    <p className="pp-text pp-text--bottom">{lines(v.Layout.textBottom)}</p>
  </div>;
}
