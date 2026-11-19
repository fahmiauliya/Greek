// The project page's light plaster (src/sections/project-detail.js): the hero's honed white plaster, rgb(232, 230, 231)
// (projects.js's wall), made in code once, in idle time: a 256 x 256 CSS px tile (512 px, for DPR 2) of very low relief
// (soft value-noise lumps, about 90 px across, and a fine grain), lit from the top right as the hero's own relief is
// (intro-text.js). Tiled behind the page (CSS) and in the open's picture of it (the same pixels). Nothing animates.
export const PLASTER = [232, 230, 231];
export const TILE = 256;                              // CSS px

function noiseGrid(n, seed) {                         // a periodic n x n grid of random values
  const g = new Float32Array(n * n); let s = seed >>> 0;
  for (let i = 0; i < g.length; i++) { s = (s * 1664525 + 1013904223) >>> 0; g[i] = s / 4294967296; }
  return g;
}
function sampler(n, seed) {                           // smooth periodic value noise over [0, 1) x [0, 1)
  const g = noiseGrid(n, seed);
  return (u, v) => {
    const x = u * n, y = v * n, xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const at = (i, j) => g[((j % n + n) % n) * n + ((i % n + n) % n)];
    const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  };
}

export function plasterTile(px = TILE * 2) {
  const c = document.createElement('canvas'); c.width = c.height = px;
  const g = c.getContext('2d'), img = g.createImageData(px, px), d = img.data;
  const lumps = sampler(3, 7), mid = sampler(9, 19), grain = sampler(96, 31);
  const h = new Float32Array(px * px);
  for (let y = 0; y < px; y++) for (let x = 0; x < px; x++) {
    const u = x / px, v = y / px;
    h[y * px + x] = 1.0 * lumps(u, v) + 0.25 * mid(u, v) + 0.05 * grain(u, v);
  }
  const L = [0.55, -0.55, 0.63], k = 3.2;             // the light: from the top right (y down), the relief's height scale
  for (let y = 0; y < px; y++) for (let x = 0; x < px; x++) {
    const i = y * px + x, xr = y * px + ((x + 1) % px), yd = ((y + 1) % px) * px + x;
    const nx = -(h[xr] - h[i]) * k, ny = -(h[yd] - h[i]) * k, nl = Math.hypot(nx, ny, 1);
    const lit = (nx * L[0] + ny * L[1] + L[2]) / nl - L[2];          // 0 on the flat: the plaster's own colour
    const f = 1 + 0.35 * lit;                                         // (a few levels either way: honed, not textured)
    d[i * 4] = PLASTER[0] * f; d[i * 4 + 1] = PLASTER[1] * f; d[i * 4 + 2] = PLASTER[2] * f; d[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return c;
}
