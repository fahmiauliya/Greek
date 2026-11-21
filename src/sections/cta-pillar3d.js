// Section part: the contact section's pillar as real interactive 3D (used by cta-wall.js on desktops; phones keep
// the lighter ray-traced column). The story tile is built into a dense 3D grid round the unit cylinder (4 texels per
// cell), displaced by the carving's height in the vertex shader, and CUT INTO PIECES along the big cracks: the bake's
// opening map gives every texel its piece (the plates between the big cracks, story_fracture.py), each piece gets
// its own copy of the boundary vertices, and every piece edge drops a broken side wall into the column (jagged,
// faceted), with a dark core behind. At rest the copies coincide: one solid pillar, the cracks exactly the baked ones.
// While the cursor moves, the pieces next to it part for real: each slides away from the cursor (its own direction,
// a spring, a soft falloff), so the big cracks open in 3D and their broken walls show; a faint warm light sits deep in
// the gap; a real point light hangs in front of the pillar at the cursor, with a real shadow map (a depth pass of the
// same displaced geometry from the light) and a thin-film iridescence on edges and rims. The tile repeats up the
// pillar: three copies stacked, recycled as it rises.
import * as THREE from 'three';
import VERT from '../core/glsl/cta-pillar.vert.glsl?raw';
import FRAG from '../core/glsl/cta-pillar.frag.glsl?raw';
import PIECE_VERT from '../core/glsl/cta-piece.vert.glsl?raw';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';

const MAXU = 64, G = 4, NSEG = 32;                   // (pieces; grid cell, texels; angular segments)

// the opening map's pixels (half size, lossless): R, G a piece's two random numbers, B texels to a big crack / 32
async function openPixels(url) {
  const blob = await fetch(url).then((r) => r.blob());
  const bmp = await createImageBitmap(blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  const c = new OffscreenCanvas(bmp.width, bmp.height); const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(bmp, 0, 0);
  return { w: bmp.width, h: bmp.height, data: x.getImageData(0, 0, bmp.width, bmp.height).data };
}

function buildTile(W, H, op) {
  const nu = W / G, nv = H / G, cols = nu + 1;
  const sx = op.w / W, sy = op.h / H;
  const px = (x, y) => {
    const ix = Math.min(op.w - 1, Math.floor((((x % W) + W) % W) * sx)), iy = Math.min(op.h - 1, Math.floor((((y % H) + H) % H) * sy));
    return (iy * op.w + ix) * 4;
  };
  // the opening map: R the structural fracture's id near here (0: none), G which side of it, B texels to its line / 32
  const keyAt = (x, y) => { const i = px(x, y); return op.data[i] ? op.data[i] * 2 + (op.data[i + 1] > 127 ? 1 : 0) : 0; };
  const nearLine = (x, y) => op.data[px(x, y) + 2] / 255 * 32 < 3.5;
  const cellK = new Int32Array(nu * nv);
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) cellK[j * nu + i] = keyAt((i + 0.5) * G, (j + 0.5) * G);
  const cell = (i, j) => cellK[(((j % nv) + nv) % nv) * nu + (((i % nu) + nu) % nu)];
  // a slit (the mesh is cut there): two neighbouring cells on opposite sides of the same fracture, right at its line
  const opp = (a, b) => a && b && (a >> 1) === (b >> 1) && a !== b;
  const slitR = (i, j) => opp(cell(i, j), cell(i + 1, j)) && nearLine((i + 1) * G, (j + 0.5) * G);
  const slitD = (i, j) => opp(cell(i, j), cell(i, j + 1)) && nearLine((i + 0.5) * G, (j + 1) * G);
  // a grid vertex is shared by the 4 cells round it, split into as many copies as the slits there cut them into:
  // the group of a cell = the cells it reaches round the vertex without crossing a slit
  const groupOf = (vi, vj, ci, cj) => {          // cell (ci, cj) is one of (vi-1|vi, vj-1|vj)
    const cs = [[vi - 1, vj - 1], [vi, vj - 1], [vi - 1, vj], [vi, vj]];
    const link = [[0, 1, !slitR(vi - 1, vj - 1)], [2, 3, !slitR(vi - 1, vj)], [0, 2, !slitD(vi - 1, vj - 1)], [1, 3, !slitD(vi, vj - 1)]];
    const par = [0, 1, 2, 3]; const f = (x) => (par[x] === x ? x : (par[x] = f(par[x])));
    for (const [a, b, ok] of link) if (ok) par[f(a)] = f(b);
    const me = cs.findIndex(([a, b]) => a === ci && b === cj);
    const roots = new Set([0, 1, 2, 3].map(f));
    return roots.size > 1 ? f(me) : -1;           // (-1: no slit here, one shared vertex)
  };
  const segs = []; let nTotal = 0;
  const DR = [0, 0.18, 0.45, 0.75, 1.0];
  for (let sg = 0; sg < NSEG; sg++) {
    const i0 = sg * nu / NSEG, i1 = (sg + 1) * nu / NSEG;
    const uvs = [], pc = [], wall = [], wn = [], seed = [], idx = [];
    const vmap = new Map();
    const vert = (vi, vj, ci, cj) => {
      const g = groupOf(vi, vj, ci, cj), key = (vj * cols + vi) * 5 + (g + 1); let v = vmap.get(key);
      if (v === undefined) {
        v = wall.length; vmap.set(key, v); uvs.push(vi * G, vj * G);
        // which way it moves: a copy on a slit reads its side from its own cell; a shared vertex from where it is
        if (g >= 0) pc.push((ci + 0.5) * G, (cj + 0.5) * G); else pc.push(vi * G, vj * G);
        wall.push(0); wn.push(0, 0); seed.push(0);
      }
      return v;
    };
    for (let j = 0; j < nv; j++) for (let i = i0; i < i1; i++) {
      const a = vert(i, j, i, j), b = vert(i + 1, j, i, j), c = vert(i + 1, j + 1, i, j), d = vert(i, j + 1, i, j);
      idx.push(a, d, b, b, d, c);
    }
    // the broken walls: along every slit, both sides drop a wall down into the column, facing across the crack
    const addWall = (ia, ja, ib, jb, ci, cj, nx, ny, sd) => {
      const base = wall.length, c = [(ci + 0.5) * G, (cj + 0.5) * G];
      for (let r = 0; r < DR.length; r++) for (let e = 0; e < 2; e++) {
        const ii = e ? ib : ia, jj = e ? jb : ja;
        uvs.push(ii * G, jj * G); pc.push(c[0], c[1]); wall.push(r === 0 ? 0.0001 : DR[r]); wn.push(nx, ny); seed.push(sd + ii * 7.13 + jj * 3.71);
      }
      for (let r = 0; r < DR.length - 1; r++) { const a = base + r * 2, b = a + 1, c2 = a + 3, d = a + 2; idx.push(a, b, d, b, c2, d); }
    };
    for (let j = 0; j < nv; j++) for (let i = i0; i < i1; i++) {
      if (slitR(i, j)) { addWall(i + 1, j, i + 1, j + 1, i, j, 1, 0, (cell(i, j) + 1) * 0.17); addWall(i + 1, j, i + 1, j + 1, i + 1, j, -1, 0, (cell(i + 1, j) + 1) * 0.17); }
      if (slitD(i, j)) { addWall(i, j + 1, i + 1, j + 1, i, j, 0, 1, (cell(i, j) + 1) * 0.31); addWall(i, j + 1, i + 1, j + 1, i, j + 1, 0, -1, (cell(i, j + 1) + 1) * 0.31); }
    }
    const geo = new THREE.BufferGeometry(), n = wall.length;
    geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));   // (computed in the shader)
    geo.setAttribute('guv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setAttribute('pc', new THREE.Float32BufferAttribute(pc, 2));
    geo.setAttribute('wall', new THREE.Float32BufferAttribute(wall, 1));
    geo.setAttribute('wn', new THREE.Float32BufferAttribute(wn, 2));
    geo.setAttribute('seed', new THREE.Float32BufferAttribute(seed, 1));
    geo.setIndex(n > 65535 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1));
    segs.push({ geo, u: (i0 + i1) / 2 * G }); nTotal += n;
  }
  // the core: a coarse inner cylinder over the same tile
  const core = new THREE.BufferGeometry(); const cu = [], ci = [], cn = 128, cm = Math.max(4, Math.round(H / 64));
  for (let j = 0; j <= cm; j++) for (let i = 0; i <= cn; i++) cu.push(i * W / cn, j * H / cm);
  for (let j = 0; j < cm; j++) for (let i = 0; i < cn; i++) { const a = j * (cn + 1) + i; ci.push(a, a + cn + 1, a + 1, a + 1, a + cn + 1, a + cn + 2); }
  const cnv = cu.length / 2;
  core.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(cnv * 3), 3));
  core.setAttribute('guv', new THREE.Float32BufferAttribute(cu, 2));
  core.setAttribute('pc', new THREE.Float32BufferAttribute(new Float32Array(cnv * 2).fill(-1e6), 2));
  core.setAttribute('wall', new THREE.Float32BufferAttribute(new Float32Array(cnv).fill(-1), 1));
  core.setAttribute('wn', new THREE.Float32BufferAttribute(new Float32Array(cnv * 2), 2));
  core.setAttribute('seed', new THREE.Float32BufferAttribute(new Float32Array(cnv), 1));
  core.setIndex(ci);
  return { segs, core, pieces: new Set(cellK).size - 1, verts: nTotal };
}

const DEPTH_FRAG = `#include <packing>
uniform vec2 tile; uniform vec4 siteR[4]; uniform sampler2D siteM0, siteM1, siteM2, siteM3;
varying vec2 vUv; varying float vWall;
float siteMask(vec2 t) {
  float m = 0.0;
  for (int k = 0; k < 4; k++) {
    vec2 l = t - siteR[k].xy; l -= tile * floor(l / tile);
    if (l.x < siteR[k].z && l.y < siteR[k].w) { vec2 q = l / siteR[k].zw;
      m = k == 0 ? texture2D(siteM0, q).r : k == 1 ? texture2D(siteM1, q).r : k == 2 ? texture2D(siteM2, q).r : texture2D(siteM3, q).r; }
  }
  return m;
}
void main() { if (vWall > -0.5 && siteMask(vUv * tile) > 0.5) discard; gl_FragColor = packDepthToRGBA(gl_FragCoord.z); }`;

// the planned fracture sites: their GLBs (Draco) and masks. Each site: SHELLS, the pieces that come out, with their
// planned path in their extras (made and collision-checked in Blender: tools/mural3d/fracture_site.py), and the
// static stone they leave: SOCKETS (the hole's floor) and the hole's side walls
async function loadSites(DIR, U) {
  const list = await fetch(DIR + 'sites/sites.json').then((r) => (r.ok ? r.json() : { sites: [] })).catch(() => ({ sites: [] }));
  const draco = new DRACOLoader(); draco.setDecoderPath(DIR + 'sites/');
  const gl = new GLTFLoader(); gl.setDRACOLoader(draco);
  const tl = new THREE.TextureLoader();
  const out = [];
  for (const [k, st] of list.sites.slice(0, 4).entries()) {
    const [g, m] = await Promise.all([gl.loadAsync(DIR + st.glb), tl.loadAsync(DIR + st.mask)]);
    m.minFilter = m.magFilter = THREE.NearestFilter; m.generateMipmaps = false; m.flipY = false; m.needsUpdate = true;
    U['siteM' + k].value = m; U.siteR.value[k].set(st.u0, st.v0, st.w, st.h);
    const pieces = [], statics = [];
    const dmax = (g.scene.userData && g.scene.userData.dmax) || (g.userData && g.userData.dmax) || 0.35;
    g.scene.traverse((o) => {
      const x = o.userData; if (!x || !x.role) return;
      const prims = [];
      o.traverse((c) => { if (c.isMesh) { const n = (c.material && c.material.name) || ''; prims.push([c.geometry, /socket/.test(n) ? 2 : /fresh/.test(n) ? 1 : 0]); } });
      if (x.role === 'shell') {
        pieces.push({ prims, kind: x.kind, lift: x.lift, lift2: x.lift2, drift: new THREE.Vector3(...x.drift), axis: new THREE.Vector3(...x.axis).normalize(),
          ang: x.ang, pivot: new THREE.Vector3(...x.pivot), delay: x.delay, M: new THREE.Matrix4(), moving: 0 });
      } else statics.push({ prims, role: x.role, M: new THREE.Matrix4(), moving: 0 });
    });
    out.push({ name: st.name, u0: st.u0, v0: st.v0, w: st.w, h: st.h, pieces, statics, dmax, t: 0 });
  }
  for (let k = out.length; k < 4; k++) { U['siteM' + k].value = new THREE.DataTexture(new Uint8Array(4), 1, 1); U['siteM' + k].value.needsUpdate = true; }
  draco.dispose();
  return out;
}

export async function createPillar3D({ renderer, meta, maps, T, DIR }) {
  const [W, H] = meta.tile;
  const op = await openPixels(DIR + (meta.open || 'story-open.webp'));
  const t0 = performance.now();
  const built = buildTile(W, H, op);
  const buildMs = performance.now() - t0;
  const rTex = W / (2 * Math.PI);
  const shadowRT = new THREE.WebGLRenderTarget(1024, 1024, { depthBuffer: true });
  const U = {
    auxMap: { value: maps.auxMap }, normalMap: { value: maps.normalMap }, toneMap: { value: maps.toneMap }, microMap: { value: maps.microMap },
    openMap: { value: maps.openMap }, shadowMap: { value: shadowRT.texture },
    tile: { value: new THREE.Vector2(W, H) }, phi: { value: 0 }, vOff: { value: 0 }, copyV: { value: 0 }, rTex: { value: rTex },
    hMin: { value: meta.heightMin }, hMax: { value: meta.heightMax }, depthR: { value: T.depthPx / rTex },
    openAmp: { value: 0 }, texC: { value: new THREE.Vector2(-1e5, -1e5) }, openR: { value: 1 },
    microSp: { value: meta.microStonePx || 0.44 }, microGain: { value: meta.microGain || 6 }, microW: { value: T.microW }, ridgeGain: { value: T.ridgeGain }, specGain: { value: T.specGain },
    lightDir: { value: new THREE.Vector3(...T.light).normalize() },
    keyPower: { value: T.keyPower }, ambient: { value: T.ambient }, exposure: { value: T.exposure }, albedo: { value: T.albedo },
    sheen: { value: T.sheen }, rough: { value: T.rough }, shadowSoft: { value: T.shadowSoft },
    envDark: { value: T.envDark }, envLight: { value: T.envLight }, envKey: { value: T.envKey }, metalKey: { value: T.metalKey },
    mRough: { value: T.mRough }, glint: { value: T.glint }, mDiff: { value: T.mDiff }, carveTint: { value: T.carveTint }, fill: { value: T.fill },
    crackWhite: { value: T.crackWhite }, hairWhite: { value: T.hairWhite },
    hover: { value: 0 }, lightR: { value: 1 }, lightPow: { value: T.lightPow3d }, filmGain: { value: T.filmGain }, glow: { value: T.glow }, shadowOn: { value: 1 },
    Lpos: { value: new THREE.Vector3() }, glowPos: { value: new THREE.Vector3() }, glowColor: { value: new THREE.Vector3(...T.glowColor) },
    lightMatrix: { value: new THREE.Matrix4() },
    siteR: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(-1e6, -1e6, 0, 0)) }, siteM0: { value: null }, siteM1: { value: null }, siteM2: { value: null }, siteM3: { value: null },
    pieceM: { value: new THREE.Matrix4() }, siteO: { value: new THREE.Vector2() }, capFace: { value: 0 }, pieceStatic: { value: 0 }, siteGlow: { value: 0 },
  };
  // the planned fracture sites (Blender: tools/mural3d/fracture_site.py): their pieces as real meshes, and a mask
  // each (where the pillar hides under them)
  const sites = await loadSites(DIR, U);
  const mat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, defines: { PILLAR: 1 } });
  const depthMat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: VERT, side: THREE.DoubleSide, defines: { PILLAR: 1 }, fragmentShader: DEPTH_FRAG });
  const pieceMat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: PIECE_VERT, fragmentShader: FRAG, side: THREE.DoubleSide, defines: { PIECE: 1 },
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });       // (closed, a piece's top wins over the pillar's)
  const pieceDepth = new THREE.ShaderMaterial({ uniforms: U, vertexShader: PIECE_VERT, side: THREE.DoubleSide, defines: { PIECE: 1 },
    fragmentShader: '#include <packing>\nvoid main() { gl_FragColor = packDepthToRGBA(gl_FragCoord.z); }' });
  const scene = new THREE.Scene(), shadowScene = new THREE.Scene();
  // copies of the tile up the pillar (the ones in view), recycled as it rises; each copy is NSEG segment meshes and
  // the core; per frame only the segments facing the camera (and, for the shadow map, near the cursor) are drawn
  const copies = [], dcopies = [];
  for (let c = 0; c < 3; c++) {
    for (const [arr, sc, m_] of [[copies, scene, mat], [dcopies, shadowScene, depthMat]]) {
      const g = new THREE.Group(); g.userData.segs = [];
      for (const sgm of built.segs) {
        const me = new THREE.Mesh(sgm.geo, m_); me.frustumCulled = false; me.userData.u = sgm.u;
        me.onBeforeRender = () => { U.copyV.value = g.userData.v || 0; m_.uniformsNeedUpdate = true; };
        g.add(me); g.userData.segs.push(me);
      }
      const b = new THREE.Mesh(built.core, m_); b.frustumCulled = false;
      b.onBeforeRender = () => { U.copyV.value = g.userData.v || 0; m_.uniformsNeedUpdate = true; };
      g.add(b); sc.add(g); arr.push(g);
    }
  }
  // the sites' pieces, per copy of the tile (and for the shadow pass)
  const pieceGroups = [], dpieceGroups = [];
  for (let c = 0; c < 3; c++) {
    for (const [arr, sc, m_] of [[pieceGroups, scene, pieceMat], [dpieceGroups, shadowScene, pieceDepth]]) {
      const g = new THREE.Group(); g.userData.sites = [];
      for (const st of sites) {
        const sg = new THREE.Group(); sg.userData.st = st; sg.userData.stat = []; g.add(sg); g.userData.sites.push(sg);
        for (const pc of [...st.statics, ...st.pieces]) for (const [geo, cap] of pc.prims) {
          const me = new THREE.Mesh(geo, m_); me.frustumCulled = false;
          const stat = pc.role ? 1 : 0;
          me.onBeforeRender = () => { U.copyV.value = g.userData.v || 0; U.siteO.value.set(st.u0, st.v0); U.pieceM.value.copy(pc.M); U.capFace.value = cap; U.pieceStatic.value = stat; m_.uniformsNeedUpdate = true; };
          if (stat) sg.userData.stat.push(me);
          sg.add(me);
        }
      }
      sc.add(g); arr.push(g);
    }
  }
  const DBG = { hidePillar: false };
  const angOf = (u, phi) => { let a = u / rTex - phi; a -= 2 * Math.PI * Math.round(a / (2 * Math.PI)); return a; };
  const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 40);
  const lightCam = new THREE.PerspectiveCamera(110, 1, 0.01, 4);

  // the cursor on the column: its ray from the camera against the unit cylinder (world), its tile place
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function cursorOnPillar(cx, cy, w, h, phi, vOff) {
    ndc.set(cx / w * 2 - 1, -(cy / h * 2 - 1)); ray.setFromCamera(ndc, camera);
    const o = ray.ray.origin, d = ray.ray.direction;
    const a = d.x * d.x + d.z * d.z, b = 2 * (o.x * d.x + o.z * d.z), c = o.x * o.x + o.z * o.z - 1, disc = b * b - 4 * a * c;
    if (disc < 0) return null;
    const t = (-b - Math.sqrt(disc)) / (2 * a), P = o.clone().addScaledVector(d, t);
    const th = Math.atan2(P.x, P.z);
    return { P, th, tex: [(th + phi) * rTex, vOff - P.y * rTex] };
  }

  let amp = 0, ampV = 0;                             // the parting's spring (shared amplitude; per piece direction)
  const info = { pieces: built.pieces, verts: built.verts, buildMs: Math.round(buildMs), amp: 0, hit: false, sites: sites.map((s_) => s_.name + ':' + s_.pieces.length + '+' + s_.statics.length) };
  return {
    info,
    debug: { U, copies, pieceGroups, sites, DBG },
    render({ w, h, scaleS, camF, camD, phi, vOff, hover, cursor, dt, css }) {
      // the camera matches the ray-traced column's (the same framing): at camD, focal camF in screen units
      camera.aspect = w / h; camera.fov = 2 * Math.atan((h / 2) / (scaleS * camF)) * 180 / Math.PI;
      camera.position.set(0, 0, camD); camera.lookAt(0, 0, 0); camera.updateProjectionMatrix();
      U.phi.value = phi; U.vOff.value = vOff;
      // the copies whose rows reach the window (its height in texels, from the camera), the segments facing it
      const halfV = Math.tan(camera.fov * Math.PI / 360) * (camD - 1) * rTex * 1.15;
      const k0 = Math.floor(vOff / H);
      for (let c = 0; c < 3; c++) {
        const v0 = (k0 - 1 + c) * H, on = v0 < vOff + halfV && v0 + H > vOff - halfV;
        copies[c].userData.v = dcopies[c].userData.v = pieceGroups[c].userData.v = dpieceGroups[c].userData.v = v0; copies[c].visible = on && !DBG.hidePillar; pieceGroups[c].visible = on;
        for (const me of copies[c].userData.segs) me.visible = Math.abs(angOf(me.userData.u, phi)) < 1.75;
        // the sites in view only (facing the camera, their rows within the window); in the shadow pass only near the cursor
        for (const sg of pieceGroups[c].userData.sites) {
          const st = sg.userData.st, sv0 = v0 + st.v0;
          sg.visible = Math.abs(angOf(st.u0 + st.w / 2, phi)) < 1.62 + st.w / 2 / rTex && sv0 < vOff + halfV * 1.35 && sv0 + st.h > vOff - halfV * 1.35;
        }
      }
      // the cursor: where it meets the pillar, the light in front of it, the pieces' directions away from it
      const hit = hover > 0.001 && cursor ? cursorOnPillar(cursor[0], cursor[1], w, h, phi, vOff) : null;
      const target = hit ? T.openPx3d / css.perTex * hover : 0;
      // a spring toward the target: quick, a slight settle, no wobble
      const kS = 140, dS = 2 * 0.8 * Math.sqrt(kS);
      ampV += (kS * (target - amp) - dS * ampV) * dt; amp += ampV * dt;
      if (hit) {
        const N = new THREE.Vector3(Math.sin(hit.th), 0, Math.cos(hit.th));
        U.Lpos.value.copy(hit.P).addScaledVector(N, T.lightZ / css.perR);
        U.glowPos.value.copy(hit.P).addScaledVector(N, -U.depthR.value * 0.7);
        U.texC.value.set(hit.tex[0], hit.tex[1]);
        // the cursor light's shadow map: the same displaced geometry from the light, looking at the cursor's point
        lightCam.position.copy(U.Lpos.value); lightCam.lookAt(hit.P); lightCam.updateMatrixWorld(); lightCam.updateProjectionMatrix();
        U.lightMatrix.value.multiplyMatrices(lightCam.projectionMatrix, lightCam.matrixWorldInverse);
        const yc = hit.P.y, ac = hit.th;
        for (let c = 0; c < 3; c++) {
          const v0 = dcopies[c].userData.v; dcopies[c].visible = v0 < hit.tex[1] + 500 && v0 + H > hit.tex[1] - 500;
          for (const me of dcopies[c].userData.segs) { let da = angOf(me.userData.u, phi) - ac; da -= 2 * Math.PI * Math.round(da / (2 * Math.PI)); me.visible = Math.abs(da) < 0.45; }
          for (const sg of dpieceGroups[c].userData.sites) {
            const st = sg.userData.st; let da = angOf(st.u0 + st.w / 2, phi) - ac; da -= 2 * Math.PI * Math.round(da / (2 * Math.PI));
            const sv0 = v0 + st.v0; sg.visible = Math.abs(da) < 0.7 && sv0 < hit.tex[1] + 600 && sv0 + st.h > hit.tex[1] - 600;
          }
        }
        void yc;
        renderer.setRenderTarget(shadowRT); renderer.setClearColor(0xffffff, 1); renderer.clear();
        renderer.render(shadowScene, lightCam);
        renderer.setRenderTarget(null); renderer.setClearColor(0x000000, 1);
        U.shadowOn.value = 1;
      } else { U.shadowOn.value = 0; }
      U.openAmp.value = amp; info.amp = amp; info.hit = !!hit;
      // the fracture sites: a site near the moving cursor opens (t: 0 -> 1 over ~1.1 s, back over ~0.8 s); every shell
      // runs its planned path at its own delay: straight out of its socket first, then a small drift and turn
      // (the same curves the collision check ran in Blender)
      const Rt = T.siteR / css.perTex;
      const ss = (a_, b_, x_) => { const q = Math.min(1, Math.max(0, (x_ - a_) / (b_ - a_))); return q * q * (3 - 2 * q); };
      const tmpT = new THREE.Matrix4(), tmpR = new THREE.Matrix4();
      info.siteOpen = 0;
      for (const st of sites) {
        let tgt = 0;
        if (hit) {
          let dx = hit.tex[0] - (st.u0 + st.w / 2), dy = (((hit.tex[1] % H) + H) % H) - (st.v0 + st.h / 2);
          dx -= W * Math.round(dx / W); dy -= H * Math.round(dy / H);
          const ex = Math.max(0, Math.abs(dx) - st.w * 0.3), ey = Math.max(0, Math.abs(dy) - st.h * 0.3);
          tgt = (hover > 0.08 ? T.siteOpen : 0) * (1 - ss(0.25 * Rt, Rt, Math.hypot(ex, ey)));   // (a moving cursor opens it all the way; it closes when the cursor rests)
        }
        const rate = tgt > st.t ? dt / T.siteOpenS : dt / T.siteCloseS;
        st.t += Math.max(-rate, Math.min(rate, tgt - st.t));
        info.siteOpen = Math.max(info.siteOpen, st.t);
        for (const pc of st.pieces) {
          const p = Math.min(1, Math.max(0, (st.t - pc.delay) / (1 - st.dmax))), e1 = ss(0, 0.6, p), e2 = ss(0.55, 1, p);
          pc.moving = e1;
          const z = pc.lift * e1 + pc.lift2 * e2;
          pc.M.makeTranslation(pc.drift.x * e2, pc.drift.y * e2, z + pc.drift.z * e2)
            .multiply(tmpT.makeTranslation(pc.pivot.x, pc.pivot.y, pc.pivot.z))
            .multiply(tmpR.makeRotationAxis(pc.axis, pc.ang * e2))
            .multiply(tmpT.makeTranslation(-pc.pivot.x, -pc.pivot.y, -pc.pivot.z));
        }
      }
      U.siteGlow.value = info.siteOpen;
      // (the hole's stone is hidden under the shells while a site is shut: drawn only while it is open)
      for (const grp of [...pieceGroups, ...dpieceGroups]) for (const sg of grp.userData.sites) for (const me of sg.userData.stat) me.visible = sg.userData.st.t > 0.0005;
      U.hover.value = hover; U.openR.value = T.openR / css.perTex; U.lightR.value = T.lightR / css.perR;
      renderer.render(scene, camera);
    },
  };
}
