// The story page's first switch (fahmi, Nov 24: "make the thumbnail switch with the text using the reveal of the home
// hero text"; 21:33 "this section should follow the scroll"): as the page scrolls, the cover dissolves into the wall and
// the intro text comes up in its place, both in the hero text's uneven blotches (core/glsl/composite9.frag.glsl inkUp, the same noise and ramps; the
// cover's cells 2.5x larger); scrolling back up rewinds it exactly (one seed both ways, so turning round mid-way never
// pops). One small WebGL canvas over the cover box draws the wall colour over the (still running) live cover where
// it has gone, and the text over that. p runs 0 (the cover) .. 1 (the text), set from the scroll (set(): stops where the scroll stops,
// nothing runs on); to() plays it on a clock, kept for the close's quick way back to the cover. The page's
// picture for the open and close (project-detail.js paint) leaves this canvas out: those always show the cover.
import NOISE from '../core/glsl/burn7-noise.glsl?raw';

const FWD = 2.0, BACK = 1.4, WALL = [236, 235, 233];

const VERT = 'attribute vec2 a; varying vec2 vUv; void main() { vUv = a * 0.5 + 0.5; gl_Position = vec4(a, 0.0, 1.0); }';
const FRAG = `precision highp float;
uniform sampler2D uText; uniform vec2 uSize; uniform float uP, uK; uniform vec3 uWall; varying vec2 vUv;
${NOISE}
float rv01(float n) { n = clamp(0.5 + 0.8 * n, 0.0, 1.0); return 0.5 - sin(asin(1.0 - 2.0 * n) / 3.0); }
float inkUp(vec2 pt, float u, vec2 o) {
  float big = rv01(bgn(pt / 30.0 + o) + 0.3 * bgn(pt / 13.0 + o.yx));
  float rise = 0.35 + 0.2 * rv01(bgn(pt / 34.0 + o + 6.4));
  float s0 = 0.5 * big - 0.12;
  float aL = smoothstep(s0, s0 + rise, u);
  float fine = rv01(bgn(pt / 3.2 + o.yx + 2.7) + 0.4 * bgn(pt / 7.0 + o + 9.1));
  float aF = smoothstep(fine - 0.3, fine + 0.3, 1.6 * u + 0.15);
  return aL * aF * smoothstep(0.0, 0.06, u);       // (exactly nothing at u 0: the cover untouched at rest)
}
void main() {
  vec2 pt = vec2(vUv.x, 1.0 - vUv.y) * uSize;
  float uc = clamp(uP / 0.55, 0.0, 1.0), ut = clamp((uP - 0.2) / 0.8, 0.0, 1.0);
  float aw = inkUp(pt / uK, uc, vec2(11.3, 4.1));  // the wall over the cover, in blotches
  vec4 t = texture2D(uText, vUv) * inkUp(pt, ut, vec2(3.1, 7.7));
  gl_FragColor = t + vec4(uWall, 1.0) * aw * (1.0 - t.a);
}`;

// The intro's Visit site: fahmi's Figma Intro pill 538:149 (83 x 39, a 1.5 px bevel round a 36 px face), drawn here in
// its three states (Rest, Hover, Pressed: the link laid over it sets which, no move on press). The same stone as the
// bar's and the footer's CSS pills (project-detail.js .stone): the bevel's and face's gradients, the face's three soft
// lights, a faint procedural grain, its label (GFS 12/24, -0.24 px, caps, a 0.4 px light under it) and the inset shadows.
const STONE = {
  rest: { b: [['#fbfaf8', 0], ['#e3e1dc', 0.45], ['#ada9a1', 1]], f: [['#f5f4f1', 0], ['#ecebe8', 0.55], ['#dedcd7', 1]], k: 1, tc: '#34312c', ty: 0.4,
    sh: [[0, -4, 5, 'rgba(0,0,0,0.05)'], [-0.75, -1.5, 1.6, 'rgba(0,0,0,0.13)'], [0.5, 1, 0.6, 'rgba(255,255,255,0.95)']] },
  hover: { b: [['#efeeeb', 0], ['#dddbd6', 0.45], ['#bdbab3', 1]], f: [['#ebeae7', 0], ['#e4e3df', 0.55], ['#d8d6d1', 1]], k: 0.6, tc: '#2b2925', ty: 0.4,
    sh: [[-0.75, -1.25, 1.4, 'rgba(0,0,0,0.11)'], [0.5, 1, 0.6, 'rgba(255,255,255,0.6)']] },
  pressed: { b: [['#a9a59d', 0], ['#d2d0ca', 0.5], ['#f7f6f3', 1]], f: [['#d4d2cd', 0], ['#dddbd7', 0.4], ['#e5e4e0', 1]], k: 0.4, tc: '#837e78', ty: 1,
    sh: [[-0.5, -1, 0.5, 'rgba(255,255,255,0.5)'], [0.75, 2, 2.5, 'rgba(0,0,0,0.26)']] },
};
// the face's lights (Figma's radial fills, as fractions of the face: centre x, y, radius x, y; colour, alpha at rest)
const LIGHTS = [[0.5, 1, 1, 0.625, '255,255,255', 0.2], [0.2, 0.3667, 0.625, 0.3333, '143,138,128', 0.1], [0.7444, 0.625, 0.5556, 0.3125, '255,255,255', 0.35]];
const PILL_H = 39, PILL_R = 21, FACE_R = 18, BEVEL = 1.5, BORDER_DEG = 172.45, FACE_DEG = 172.77;
let grainTile = null;
function grain() {                                   // a small tile of dark specks (made once, at random)
  if (grainTile) return grainTile;
  const c = document.createElement('canvas'); c.width = c.height = 96;
  const g = c.getContext('2d'), im = g.createImageData(96, 96);
  for (let i = 0; i < im.data.length; i += 4) { const r = Math.random(); im.data[i] = 51; im.data[i + 1] = 48; im.data[i + 2] = 43; im.data[i + 3] = Math.round(r * r * 255 * 0.5); }
  g.putImageData(im, 0, 0); return (grainTile = c);
}
const cssGrad = (g, deg, x, y, w, h, stops) => {     // a CSS linear-gradient(deg) over the box x, y, w, h
  const a = deg * Math.PI / 180, dx = Math.sin(a), dy = -Math.cos(a), L = Math.abs(w * dx) + Math.abs(h * dy), cx = x + w / 2, cy = y + h / 2;
  const lg = g.createLinearGradient(cx - dx * L / 2, cy - dy * L / 2, cx + dx * L / 2, cy + dy * L / 2);
  for (const [c, o] of stops) lg.addColorStop(o, c);
  return lg;
};
export function drawStonePill(g, x, y, w, label, state, dpr) {
  const S = STONE[state] || STONE.rest, h = PILL_H;
  g.save();
  g.fillStyle = cssGrad(g, BORDER_DEG, x, y, w, h, S.b); g.beginPath(); g.roundRect(x, y, w, h, PILL_R); g.fill();
  const fx = x + BEVEL, fy = y + BEVEL, fw = w - 2 * BEVEL, fh = h - 2 * BEVEL;
  const face = () => { g.beginPath(); g.roundRect(fx, fy, fw, fh, FACE_R); };
  face(); g.clip();
  g.fillStyle = cssGrad(g, FACE_DEG, fx, fy, fw, fh, S.f); g.fillRect(fx, fy, fw, fh);
  for (const [cx, cy, rx, ry, rgb, a] of LIGHTS) {
    g.save(); g.translate(fx + cx * fw, fy + cy * fh); g.scale(rx * fw, ry * fh);
    const rg = g.createRadialGradient(0, 0, 0, 0, 0, 1); rg.addColorStop(0, `rgba(${rgb},${a * S.k})`); rg.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = rg; g.fillRect(-2, -2, 4, 4); g.restore();
  }
  g.save(); g.globalAlpha = 0.1; g.fillStyle = g.createPattern(grain(), 'repeat'); g.fillRect(fx, fy, fw, fh); g.restore();
  g.font = '400 12px "GFS Neohellenic", "Iowan Old Style", Georgia, serif'; if ('letterSpacing' in g) g.letterSpacing = '-0.24px';
  const t = label.toUpperCase(), lw = g.measureText(t).width, m = g.measureText('HG'), A = m.fontBoundingBoxAscent || 9.6, D = m.fontBoundingBoxDescent || 2.4;
  g.save(); g.shadowColor = 'rgba(255,255,255,0.85)'; g.shadowBlur = 0; g.shadowOffsetX = 0.4 * dpr; g.shadowOffsetY = S.ty * dpr;
  g.fillStyle = S.tc; g.fillText(t, x + (w - lw) / 2, fy + (fh - 24) / 2 + (24 - A - D) / 2 + A); g.restore();
  for (const [ox, oy, b, c] of S.sh) {               // inset shadows: a ring round the face, only its shadow falls inside
    g.save(); g.shadowColor = c; g.shadowBlur = b * dpr; g.shadowOffsetX = ox * dpr; g.shadowOffsetY = oy * dpr; g.fillStyle = '#000';
    g.beginPath(); g.rect(fx - 20, fy - 20, fw + 40, fh + 40); g.roundRect(fx, fy, fw, fh, FACE_R); g.fill('evenodd'); g.restore();
  }
  g.restore();
}
export const stonePillWidth = (g, label) => {        // the pill's width for its label (14 px each side of it, and the bevel)
  g.save(); g.font = '400 12px "GFS Neohellenic", "Iowan Old Style", Georgia, serif'; if ('letterSpacing' in g) g.letterSpacing = '-0.24px';
  const w = Math.round(g.measureText(label.toUpperCase()).width + 28 + 2 * BEVEL); g.restore(); return w;
};

// box: the cover's box (the canvas goes in it); cover: the cover itself (hidden once fully gone); paras: the intro;
// visit: the Visit site link (laid over the drawn pill, clickable once the text is in)
export function createStoryReveal({ box, cover, paras, visit, reducedMotion = false }) {
  const cv = document.createElement('canvas');
  cv.className = 'ps-gl'; cv.setAttribute('aria-hidden', 'true');
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return { to() {}, resize() {}, destroy() {}, p: 0 };   // (no WebGL: the cover stays; Visit site is on the bar)
  box.appendChild(cv);
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr);
  gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aLoc = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(aLoc); gl.vertexAttribPointer(aLoc, 2, gl.FLOAT, false, 0, 0);
  const U = (n) => gl.getUniformLocation(pr, n);
  const uP = U('uP'), uSize = U('uSize'), uK = U('uK');
  gl.uniform3f(U('uWall'), WALL[0] / 255, WALL[1] / 255, WALL[2] / 255); gl.uniform1i(U('uText'), 0); gl.uniform1f(uK, 2.5);
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

  let w = 0, h = 0, p = 0, target = 0, raf = 0, last = 0, rate = 0, dead = false, pillState = 'rest', hovered = false;
  // the link over the pill sets its state: hovered (a mouse), pressed (any pointer, held); drawn again on each change
  const setPill = (st) => { if (dead || st === pillState) return; pillState = st; drawText(); apply(); };
  if (visit) {
    visit.addEventListener('pointerenter', (e) => { hovered = e.pointerType === 'mouse'; setPill(hovered ? 'hover' : 'rest'); });
    visit.addEventListener('pointerleave', () => { hovered = false; setPill('rest'); });
    visit.addEventListener('pointerdown', () => setPill('pressed'));
    for (const ev of ['pointerup', 'pointercancel']) visit.addEventListener(ev, () => setPill(hovered ? 'hover' : 'rest'));
  }
  // the intro as the page set it (his Figma: GFS Neohellenic 20/24 caps, 1.3 px tracking, 480 wide, 16 between
  // paragraphs, Visit site 60 below), in ink on the wall, centred in the box; phones smaller
  function drawText() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2), c = document.createElement('canvas');
    c.width = cv.width; c.height = cv.height;
    const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const small = w < 600, fs = small ? 13 : 20, lh = small ? 17 : 24, pg = small ? 10 : 16, gv = small ? 20 : 60, tw = Math.min(480, w - 48);
    g.font = `400 ${fs}px "GFS Neohellenic", "Iowan Old Style", Georgia, serif`;
    if ('letterSpacing' in g) g.letterSpacing = (small ? 0.6 : 1.3) + 'px';
    const lines = (t) => {                           // wrapped as the browser would, at word gaps
      const out = []; let cur = '';
      for (const word of t.toUpperCase().split(/\s+/)) { const next = cur ? cur + ' ' + word : word; if (cur && g.measureText(next).width > tw) { out.push(cur); cur = word; } else cur = next; }
      if (cur) out.push(cur); return out;
    };
    const blocks = paras.map(lines), m = g.measureText('HG'), A = m.fontBoundingBoxAscent || fs * 0.8, D = m.fontBoundingBoxDescent || fs * 0.2;
    const textH = blocks.reduce((s, b) => s + b.length * lh, 0) + pg * Math.max(0, blocks.length - 1), pillH = PILL_H;
    let y = Math.round((h - textH - (visit ? gv + pillH : 0)) / 2);
    g.fillStyle = 'rgb(29, 27, 24)';
    blocks.forEach((b, i) => {
      for (const ln of b) { const lw = g.measureText(ln).width; g.fillText(ln, (w - lw) / 2, y + (lh - A - D) / 2 + A); y += lh; }
      if (i < blocks.length - 1) y += pg;
    });
    if (visit) {                                     // the stone pill (Figma 538:149), in the state the link has
      y += gv;
      const pw = stonePillWidth(g, 'Visit site'), px = Math.round((w - pw) / 2);
      drawStonePill(g, px, y, pw, 'Visit site', pillState, dpr);
      Object.assign(visit.style, { left: px + 'px', top: y + 'px', width: pw + 'px', height: pillH + 'px' });
    }
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
  }
  function draw() {
    if (dead) return;
    gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(pr);
    gl.uniform1f(uP, p); gl.uniform2f(uSize, w, h);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  function apply() {
    cv.style.visibility = p > 0 ? '' : 'hidden';
    if (cover) cover.style.visibility = p >= 1 ? 'hidden' : '';   // (gone under the wall: not drawn at all)
    if (visit) visit.classList.toggle('on', p > 0.6);   // (the text is whole by about 0.6)
    if (p > 0) draw();
  }
  function resize() {
    if (dead) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = box.clientWidth; h = box.clientHeight;
    cv.width = Math.max(1, Math.round(w * dpr)); cv.height = Math.max(1, Math.round(h * dpr));
    drawText(); apply();
  }
  function tick(now) {
    raf = 0; if (dead) return;
    const dt = last ? Math.min(1 / 30, (now - last) / 1000) : 1 / 60; last = now;   // (a long frame never jumps it)
    p = target > p ? Math.min(target, p + dt * (rate || 1 / FWD)) : Math.max(target, p - dt * (rate || 1 / BACK));
    apply();
    if (p !== target) raf = requestAnimationFrame(tick); else last = 0;
  }
  function set(v) {                                  // the scroll's own position, drawn now (cancels any clock)
    if (dead) return;
    v = Math.min(1, Math.max(0, v));
    if (raf) { cancelAnimationFrame(raf); raf = 0; last = 0; }
    target = v;
    if (v === p) return;
    p = v; apply();
  }
  function to(t, dur = 0) {                          // dur: this run's own length in s (the close: quickly back to the cover)
    if (dead) return;
    rate = dur > 0 ? 1 / dur : 0;
    if (t === target) return;
    target = t;
    if (reducedMotion) { p = t; apply(); return; }
    if (!raf) { last = 0; raf = requestAnimationFrame(tick); }
  }
  resize();
  if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('400 20px "GFS Neohellenic"'), document.fonts.load('400 14px "Geist"')]).then(() => { if (!dead) { drawText(); apply(); } }, () => {});
  return {
    set, to, resize,
    destroy() { dead = true; if (raf) cancelAnimationFrame(raf); raf = 0; if (cover) cover.style.visibility = ''; const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); cv.remove(); },
    get p() { return p; },
  };
}
