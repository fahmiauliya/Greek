// The burn from several points (src/core/glsl/burn-multi.glsl): each hole's torn edge as a radius per direction.
// A burn7 hole's edge radius depends only on the direction from its centre (its lobes, bumps and tongues are noise of
// the direction) and on its size and the burn clock, not on the pixel. So it is worked out here once per frame, for
// BN holes x EDGE_N directions (burn7.glsl's lines, its noise ported from burn7-noise.glsl), into a small float
// texture the shader reads: one lookup per hole per pixel instead of six noise calls.
import * as THREE from 'three';

export const EDGE_N = 256;                 // directions per hole (linear between them: the crinkle adds the fine detail)
const REBUILD = 0.002;                     // the burn's p between rebuilds of the shapes (about 6 px of scroll)
const fract = (x) => x - Math.floor(x);
const hash2 = (x, y) => [-1 + 2 * fract(Math.sin(x * 127.1 + y * 311.7) * 43758.5453123), -1 + 2 * fract(Math.sin(x * 269.5 + y * 183.3) * 43758.5453123)];
// (Dec 3, phones) the noise's lattice is small and asked for thousands of times a rebuild: each corner worked out once
const HN = 512, HC = new Array(HN * HN);
function bh2(x, y) {
  const i = x + HN / 2, j = y + HN / 2;
  if (i < 0 || j < 0 || i >= HN || j >= HN) return hash2(x, y);
  return HC[j * HN + i] || (HC[j * HN + i] = hash2(x, y));
}
function bgn(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = bh2(ix, iy), b = bh2(ix + 1, iy), c = bh2(ix, iy + 1), d = bh2(ix + 1, iy + 1);
  const va = a[0] * fx + a[1] * fy, vb = b[0] * (fx - 1) + b[1] * fy, vc = c[0] * fx + c[1] * (fy - 1), vd = d[0] * (fx - 1) + d[1] * (fy - 1);
  const ab = va + (vb - va) * ux, cd = vc + (vd - vc) * ux;
  return ab + (cd - ab) * uy;
}
const bss = (a, b, x) => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t); };
export const bholeR7 = (p) => 0.27 * bss(0, 0.2, p) + 0.06 * bss(0.2, 0.4, p) + 0.2 * bss(0.4, 0.52, p) + 0.08 * bss(0.52, 0.7, p)
  + 1.25 * Math.pow(bss(0.7, 0.9, p), 1.4) + 0.3 * bss(0.9, 0.97, p);

// spots: [[fx, fy, start, scale], ...]; the texture's red: each hole's edge radius (window heights) per direction
// (Dec 3, fahmi's iPhone 13: the burn's holes were plain circles) phones' GPUs do not filter 32-bit float textures
// (no OES_texture_float_linear: the lookup reads 0): half() is the same table as 16-bit floats, which every WebGL2 GPU
// filters. The float table stays: it is the one the crumbles read (tex.image.data)
export function createBurnEdges(spots) {
  const BN = spots.length, data = new Float32Array(EDGE_N * BN);
  const tex = new THREE.DataTexture(data, EDGE_N, BN, THREE.RedFormat, THREE.FloatType);
  tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.generateMipmaps = false; tex.needsUpdate = true;
  let h16 = null;
  function half() {
    if (h16) return h16;
    h16 = new THREE.DataTexture(new Uint16Array(EDGE_N * BN), EDGE_N, BN, THREE.RedFormat, THREE.HalfFloatType);
    h16.minFilter = h16.magFilter = THREE.LinearFilter; h16.wrapS = THREE.RepeatWrapping; h16.wrapT = THREE.ClampToEdgeWrapping;
    h16.generateMipmaps = false; fill16();
    return h16;
  }
  function fill16() { const d = h16.image.data; for (let i = 0; i < d.length; i++) d[i] = THREE.DataUtils.toHalfFloat(data[i]); h16.needsUpdate = true; }
  let lastP = -1;
  // (the table holds each hole's edge over its mean radius: the shader multiplies by the radius at the burn's p now, so
  // the holes grow smoothly between rebuilds; the shape itself is rebuilt only once p has moved REBUILD since the last)
  // (the lobes at burn7's t = 0: a fixed torn shape per hole; burn-multi.glsl turns each one slowly about its centre,
  // so at rest the edge lives on while every hole keeps exactly its size)
  function update(p, t = 0) {
    if (lastP >= 0 && Math.abs(p - lastP) < REBUILD) return false;
    lastP = p;
    const a1 = 0.5 * Math.sin(t * 0.15) + 0.25 * Math.sin(t * 0.23 + 1.3), a2 = -0.35 * Math.sin(t * 0.19 + 0.7) - 0.2 * Math.sin(t * 0.29 + 2.1);
    const a3 = 0.25 * Math.sin(t * 0.27 + 2.4) + 0.12 * Math.sin(t * 0.43 + 0.2), a4 = -0.3 * Math.sin(t * 0.31 + 1.1) - 0.15 * Math.sin(t * 0.47 + 3);
    const a5 = 0.22 * Math.sin(t * 0.25 + 0.4) + 0.12 * Math.sin(t * 0.39 + 2.6);
    const rot = (cx, cy, a) => [Math.cos(a) * cx - Math.sin(a) * cy, Math.sin(a) * cx + Math.cos(a) * cy];
    for (let i = 0; i < BN; i++) {
      const [, , s, k] = spots[i];
      const pi = Math.min(Math.max((p - s) / (1 - s), 0), 1);
      const R = bholeR7(Math.max(pi, 0.002)) * k;          // (a hole not yet lit: its first shape, ready for when it is)
      const shx = i * 7.31, shy = i * 3.17, big = bss(0.05, 0.15, R);
      for (let j = 0; j < EDGE_N; j++) {
        const th = (j + 0.5) / EDGE_N * 2 * Math.PI - Math.PI, cx = Math.cos(th), cy = Math.sin(th);
        let v;
        v = rot(cx, cy, a1); const low = bgn(v[0] * (0.9 + 0.4 * R) + 3.1 + shx, v[1] * (0.9 + 0.4 * R) + 7.7 + shy);
        v = rot(cx, cy, a2); const bump = Math.abs(bgn(v[0] * (1.9 + 0.5 * R) + 9.2 + shx, v[1] * (1.9 + 0.5 * R) + 1.4 + shy));
        v = rot(cx, cy, a3); const bump2 = Math.abs(bgn(v[0] * (4.2 + 0.6 * R) + 4.4 + shx, v[1] * (4.2 + 0.6 * R) + 2.2 + shy));
        v = rot(cx, cy, a4); const w = rot(cx, cy, -a4);
        const bumpS = Math.abs(bgn(v[0] * 5 + 1.3 + shx, v[1] * 5 + 6.1 + shy)) + 0.6 * Math.abs(bgn(w[0] * 9 + 8.3 + shx, w[1] * 9 + 2.2 + shy));
        v = rot(cx, cy, a5); const tongue = Math.abs(bgn(v[0] * 3.6 + 5 + shx, v[1] * 3.6 + 1 + shy));
        const lob = 0.55 * low + 0.55 * (bump - 0.25) + 0.18 * (bump2 - 0.25);
        data[i * EDGE_N + j] = (R * (1 + 0.6 * lob * big) + Math.min(R, 0.12) * 0.22 * (bumpS - 0.45) + Math.min(R, 0.3) * 0.12 * (tongue - 0.3) * big) / R;
      }
    }
    tex.needsUpdate = true; if (h16) fill16();
    return true;
  }
  return { tex, half, update };
}
