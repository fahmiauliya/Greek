import{B as e,C as t,D as n,E as r,F as i,H as a,I as o,L as s,M as c,P as l,S as u,T as d,U as f,V as p,b as m,c as h,f as g,g as _,h as v,j as ee,l as te,m as ne,p as re,r as y,s as ie,u as ae,v as oe,w as se,y as ce,z as le}from"./stone.frag-mgozAPuS.js";import"./hero-core-DA4DzQgs.js";var b=`// Round 6 (fahmi Dec 1 15:29): the carving's broken corners come from the stone bake (carveMap A, tmp/cta-balloon-3011/bake6).
// (archive/cta-balloon2.html, from cta-balloon.html: fahmi Nov 30 14:51, a smaller spot like the ref and the carving at
// 2/3 its size (more of it round a turn), 14:55 the hero's grey-metal hover on it. Before: Nov 30 13:20, ref rec 13.18.55: the forms swell out of the wall "like a balloon" and
// sink back into it, and the detail is real carving, "not like just clay"; 13:24: our own column, carved finer)
// Shared by the column's mesh and its shadow pass. The column's carving is built HERE, at full sharpness, from:
//   eggMap  the upper moulding (egg-and-dart in shells over a bead-and-reel), meaMap the lower one (the running key):
//           Blender meshes ray-cast at 5 samples a texel (tmp/cta-balloon-3011/cells_blender.py, post.py), one period
//           along the band x the moulding and 24 texels into the field and the shaft; R sharp, G the same blurred (6 texels)
//   the shaft's flutes (elliptic channels with spoon ends) and the band's tablets: exact shapes, computed here
// Heights are texels over the band's field. At rest (k 0) everything is the flat wall; where the trail touches it the
// carving swells out as its blurred shape (a balloon) and sharpens as it comes fully out; leaving, it softens and sinks.
uniform sampler2D eggMap, meaMap, trailMap, sceneMap, carveMap;
uniform float brkMax;            // round 6: carveMap A = 1 - how deep a broken-off flake cuts the carving (texels / brkMax)
uniform vec3 sceneN;               // the scenes' reliefs (round 5, scenes.py): how many scenes, the atlas's w x h (texels)
uniform float sceneLod;
uniform vec2 tile;                 // W x H texels
uniform vec4 counts;               // round one turn: egg-and-darts, keys, flutes, scenes (balloon.json n)
uniform float phi, vAbs;           // the turn (rad); the drift (texels, unwrapped: the tile V at the window's middle)
uniform float depthK, kMin, cellLod;  // cellLod: the cells' level as fine as a screen pixel
uniform vec2 lead;                 // (Dec 2) how far the carving's height leads the wanderer's reveal (0..1); the tallest height (texels)
const float TAU = 6.28318530718;
const float HB = 280.0, MO = 70.0, MG = 24.0;     // the band's half height, a moulding's height, the cells' margin
const float SH = 16.0, FD = 13.0, FG = 36.0;      // the shaft's face, the flutes' depth, their ends' gap to the mouldings
const float BH = 28.0, BCH = 4.5;                 // the tablets' height, their chamfer

// the trail (an eighth of the tile's texels each way, two tile heights), read as a smooth cubic B-spline (4 filtered taps):
// the spot's edge cuts through the carving, so its slope there shows, and a linear read showed its cells as steps
vec4 trailAt(vec2 UV) {
  vec2 n = vec2(tile.x / 8.0, tile.y / 4.0), st = vec2(UV.x / tile.x, UV.y / (2.0 * tile.y)) * n - 0.5, i = floor(st), f = st - i;
  vec2 f2 = f * f, f3 = f2 * f;
  vec2 w0 = (1.0 - 3.0 * f + 3.0 * f2 - f3) / 6.0, w1 = (4.0 - 6.0 * f2 + 3.0 * f3) / 6.0, w3 = f3 / 6.0, w2 = 1.0 - w0 - w1 - w3;
  vec2 g0 = w0 + w1, g1 = w2 + w3;
  vec2 h0 = (i - 0.5 + w1 / g0) / n, h1 = (i + 1.5 + w3 / g1) / n;
  return g0.y * (g0.x * textureLod(trailMap, h0, 0.0) + g1.x * textureLod(trailMap, vec2(h1.x, h0.y), 0.0))
       + g1.y * (g0.x * textureLod(trailMap, vec2(h0.x, h1.y), 0.0) + g1.x * textureLod(trailMap, h1, 0.0));
}
float smaxe(float a, float e) { return 0.5 * (a + sqrt(a * a + e * e)); }
// a clamp to 0..1 with its two corners rounded (k: the rounding, in u)
float sclamp(float u, float k) {
  if (u <= -k) return 0.0;
  if (u < k) return (u + k) * (u + k) / (4.0 * k);
  if (u <= 1.0 - k) return u;
  if (u < 1.0 + k) return 1.0 - (1.0 + k - u) * (1.0 + k - u) / (4.0 * k);
  return 1.0;
}
// one tablet (sd: its signed distance, texels): flat top, a crisp chamfer, a shallow sunk panel; soft: a swelling
vec2 tablet(float sd) {
  float x = -sd;
  float sharp = BH * sclamp(x / BCH, 0.12) - 2.2 * sclamp((x - 13.0) / 1.2, 0.2);
  return vec2(sharp, BH * 0.92 * smoothstep(-12.0, 34.0, x));
}
float sdRect(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }

// the carving here (texels over the field): x sharp, y soft
vec2 relAt(vec2 UV) {
  float W = tile.x, H = tile.y, sl = H / W;
  float t = mod(UV.y - (H * 0.5 + UV.x * sl) + H * 0.5, H) - H * 0.5;     // across the band (+ down), on the torus
  float at = abs(t);
  if (at < HB - MG) {                                                     // the band's field: the scenes' tablets
    float Uw = mod(UV.x, W), sw = W / counts.w, slot = floor(Uw / sw), cu = (slot + 0.5) * sw;
    float row = mod(slot, sceneN.x) * 434.0;                               // (this scene's row in the atlas)
    vec2 r = vec2(0.0);
    for (int i = 0; i < 3; i++) {
      vec3 b = i == 0 ? vec3(-260.0, 220.0, 300.0) : (i == 1 ? vec3(0.0, 300.0, 459.2) : vec3(300.0, 240.0, 360.0));
      vec3 c = i == 0 ? vec3(0.0, 194.0, 274.0) : (i == 1 ? vec3(194.0, 274.0, 434.0) : vec3(468.0, 214.0, 334.0));
      float dU = mod(Uw - cu - b.x + W * 0.5, W) - W * 0.5;
      vec2 p = vec2(dU, t - (HB - 38.0 - b.z * 0.5)), q = p + c.yz * 0.5;   // (q: on the tablet's sunk face, from its top left)
      vec2 tb = tablet(sdRect(p, vec2(b.y, b.z) * 0.5, 8.0));
      // round 5: a piece of the hero's own carving on the face (fahmi Nov 30 19:30, ref his hero's Achilles medallion)
      if (q.x > 0.0 && q.y > 0.0 && q.x < c.y && q.y < c.z) tb += textureLod(sceneMap, vec2(c.x + q.x, row + q.y) / sceneN.yz, sceneLod).rg;
      r = max(r, tb);
    }
    return r;
  }
  if (at < HB + MO + MG) {                                                // a moulding (from the field outward)
    float cy = (at - HB + MG) / (MO + 2.0 * MG);
    return t < 0.0 ? textureLod(eggMap, vec2(UV.x * counts.x / W, cy), cellLod).rg : textureLod(meaMap, vec2(UV.x * counts.y / W, cy), cellLod).rg;
  }
  // the shaft: the flutes, each an elliptic channel ending round (a capsule, true round on the column), between fillets
  float P = W / counts.z, CW = 0.38 * P, L = H - 2.0 * (HB + MO);
  float du = (fract(UV.x / P) - 0.5) * P;
  float ts = mod(t - (HB + MO), H);                                       // 0 .. L down the shaft
  float fade = smoothstep(MG, MG + 10.0, min(ts, L - ts));
  vec2 dep[2];
  for (int i = 0; i < 2; i++) {                                           // this flute and the nearer neighbour (their round tails meet)
    float u = i == 0 ? du : du - sign(du) * P;
    float yy = ts + sl * u;                                               // (straight down that flute's own axis)
    float d = length(vec2(u, yy - clamp(yy, FG + CW, L - FG - CW))) / CW, a = 1.0 - d * d;
    dep[i] = vec2(sqrt(smaxe(a, 0.05) / smaxe(1.0, 0.05)), 0.9 * sqrt(smaxe(a, 0.9) / smaxe(1.0, 0.9)));
  }
  vec2 kk = vec2(0.03, 0.2), hh = max(kk - abs(dep[0] - dep[1]), 0.0) / kk;       // (a smooth max: the fillet's crest rounded)
  return SH - FD * (max(dep[0], dep[1]) + hh * hh * kk * 0.25) * fade;
}
// how sharp the carving is at k: soft (the balloon) while it swells, crisp only as it comes fully out
float crisp(float k) { return smoothstep(0.6, 1.0, k); }
// how far out (0..1) the carving is here: the trail's k at this very point (round 2: the spot cuts through the pieces as
// in the reference, a small soft circle; round 1 read it inside each piece, which smeared the circle along the band)
float kAt(vec2 UV) { return trailAt(UV).g; }
// the surface: x its height over the plain column (texels), y how far out (0 the wall .. 1 fully carved), z sharp, w soft
// Dec 2 10:11 WIB (fahmi, rec 10.06.45, Immersive Garden's home: "random shape not just circle"): where the wanderer
// made it (the trail's a), the carving's tall parts come out first and its low ones last, and sink back the other way
// round, so its patch's outline follows the carving's own forms instead of a round spot. The cursor's stays as it was.
// 10:32 (rec 10.30.04, "need more smooth"): the first try (a straight ramp, clamped) made each piece come out twice as
// fast and stop with a jolt; now one smooth curve: the same 0 and 1, the tall ahead / the low behind by at most lead x
// a quarter, never more than 1 + lead times the spring's own pace, no corner anywhere.
vec4 surfAt(vec2 UV) {
  vec2 r = relAt(UV);
  vec4 tr = trailAt(UV);
  float k0 = clamp(tr.g, 0.0, 1.0), hs = 2.0 * clamp(r.y / lead.y, 0.0, 1.0) - 1.0;
  float kl = k0 + lead.x * hs * k0 * (1.0 - k0);
  float k = clamp(max(mix(k0, kl, clamp(tr.a, 0.0, 1.0)), kMin), 0.0, 1.0);
  float c = crisp(k);
  float brk = (1.0 - textureLod(carveMap, UV / tile, 0.0).a) * brkMax * c;   // (round 6: the broken corners, as it sharpens)
  float rel = mix(r.y, r.x, c) - brk;                                     // (the balloon: blurred while it swells, then crisp)
  return vec4(depthK * k * rel, k, r);
}
float zAt(vec2 UV) { return surfAt(UV).x; }
`,x=`// the column's mesh: vertex (i, j) of a grid fixed to the column's own lattice (grid0 moves in whole steps as the column
// turns and drifts, so no vertex ever slides over the carving), lifted by the carving as far as it is out. Its rows run
// along the band (sheared by the band's slope), so every edge of the carving (the band's mouldings, the tablets' tops,
// the flutes' sides) lies along the grid: no staircase where a sharp edge crosses the mesh
uniform vec2 grid0;
uniform float gridS;
varying vec2 vUV;
varying vec3 vW;
void main() {
  vec2 UV = grid0 + position.xy * gridS;
  UV.y += UV.x * tile.y / tile.x;
  float rT = tile.x / TAU, r = 1.0 + zAt(UV) / rT, th = UV.x / rT - phi;
  vec3 P = vec3(r * sin(th), (vAbs - UV.y) / rT, r * cos(th));
  vUV = UV; vW = P;
  gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.0);
}
`,ue=`// Round 9 (fahmi Dec 1 17:30, rec 17.28.45: "remove the wall textture that you create with code and make it just implement it
// at code"): no stone generated in code on the wall any more (no baked lumps, cracks, pits, unevenness): the wall is the
// room's own stone again (wallMap = public/room-v5/wall.jpg at half size, as rounds 1-5) and the risen carving is that same
// stone, its carved detail (the carving's own slope) lit as round 8.
// Round 8 (fahmi Dec 1 17:04, his pick: "Same dark stone as the wall"): the risen carving is the wall's own dark stone,
// shown only by light and shadow; its light grows stronger as it comes out crisp, and stays dim while it swells soft (no glow).
// Round 7 (fahmi Dec 1 16:16, "are you working at the 3d file? the result looks not natural"): the stone at the hero's own
// settings, and its fine detail lit the hero's way (make_hero.py's Blender light: a soft sun close to the front plus an even
// fill, on matte stone); the big forms keep the room's low light and long shadows.
// Round 6 (fahmi Dec 1 15:29): one stone for wall and carving, from the bake (wallMap, carveMap); raised grey ~#58595a.
// the column's look: ONE material, the room's stone (so at rest it is exactly the room's wall), lit by one soft fixed
// light from the upper left relative to the plain column there, with the forms' real shadows from a shadow map (16
// rotated taps: soft). Round 3 (fahmi Nov 30 19:13: "walls own dark stone but little bit grey color like home page but
// must strong for this CTA"): as the carving comes out it stays that stone and that light, turned a strong cool grey
// (its own brightness x greyK, no colour), the raised carving turning first; no light follows the cursor. The slope
// comes from the same surface the mesh is built from, hStep apart (finer than the mesh)
// Round 4 (19:26: "need more black", the rest "terlihat samar"): at rest nothing turns grey (the tallest edges did)
uniform sampler2D wallMap, shadowMap;   // (round 9: wallMap = the room's stone again, as round 5)
uniform float hover, edge, breakup;
uniform vec2 wallK, view;
uniform float dpr, riseK, softC, shAmt, cavK, shadowR, shadowTexel, shBias, nOff, hStep, formLift;
uniform vec3 lightDir, dustTone;
uniform vec2 slopeK;
uniform float toneK, detK, gateA, gateB, heroFill, heroKey, formK, swellDim;
uniform vec3 heroSun;
uniform mat4 lightVP;
uniform float bgU, bgK;   // the wall's appear: its spread (0 none .. 1 all) and an overall fade (out: 1 -> 0)
// The wall's appear (fahmi Dec 1 22:34 WIB, rec 22.19.37, Immersive Garden's footer: "the content first appear and then the
// bg fading ... fading have several place"; 23:14 "i dont like appear fading that you implemented, not smooth": no noise,
// no grain). Five big soft areas, placed off the text's row, each a soft round light growing from its middle and
// brightening, one after another (a tenth of the time apart), until they join over the whole wall (the whole wall's light
// an even S over the time); the last fifth of the time blends whatever is left to full. Going out: one plain fade (bgK).
const vec2 SPOT[5] = vec2[5](vec2(0.22, 0.20), vec2(0.80, 0.22), vec2(0.55, 0.80), vec2(0.92, 0.78), vec2(0.12, 0.78));
float wallAppear(vec2 cp) {           // cp: CSS px in the section, top-left
  if (bgU >= 1.0) return bgK;
  if (bgU <= 0.0) return 0.0;
  float L = max(view.x, view.y);
  vec2 p = cp / L, V = view / L;
  float keep = 1.0;
  for (int i = 0; i < 5; i++) {
    float t = clamp((bgU - float(i) * 0.1) / 0.6, 0.0, 1.0);
    float r = 0.8 * (1.0 - (1.0 - t) * (1.0 - t)) + 1e-4;              // its reach (long sides of the window), easing out
    float a = (1.0 - smoothstep(0.0, r, length(p - SPOT[i] * V))) * t;  // soft all the way from its middle, brightening
    keep *= 1.0 - a;
  }
  return mix(1.0 - keep, 1.0, smoothstep(0.8, 1.0, bgU)) * bgK;
}
varying vec2 vUV;
varying vec3 vW;
const vec2 PD[16] = vec2[16](vec2(-0.94201624, -0.39906216), vec2(0.94558609, -0.76890725), vec2(-0.094184101, -0.92938870),
  vec2(0.34495938, 0.29387760), vec2(-0.91588581, 0.45771432), vec2(-0.81544232, -0.87912464), vec2(-0.38277543, 0.27676845),
  vec2(0.97484398, 0.75648379), vec2(0.44323325, -0.97511554), vec2(0.53742981, -0.47373420), vec2(-0.26496911, -0.41893023),
  vec2(0.79197514, 0.19090188), vec2(-0.24188840, 0.99706507), vec2(-0.81409955, 0.91437590), vec2(0.19984126, 0.78641367),
  vec2(0.14383161, -0.14100790));
float shadowAt(vec3 P, vec3 Nw, float ndl) {
  vec4 L = lightVP * vec4(P + Nw * nOff * (1.0 + 1.0 * (1.0 - max(ndl, 0.0))), 1.0);   // (normal offset: no self-shadowing)
  vec3 p = L.xyz / L.w * 0.5 + 0.5;
  if (p.x <= 0.0 || p.x >= 1.0 || p.y <= 0.0 || p.y >= 1.0) return 1.0;
  float ang = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) * TAU;
  float cs = cos(ang), sn = sin(ang), s = 0.0;
  for (int i = 0; i < 16; i++) {
    vec2 o = vec2(cs * PD[i].x - sn * PD[i].y, sn * PD[i].x + cs * PD[i].y) * shadowR * shadowTexel;
    s += p.z - shBias > textureLod(shadowMap, p.xy + o, 0.0).r ? 0.0 : 1.0;
  }
  return s / 16.0;
}
void main() {
  // the appear (Dec 1 22:34 WIB): no rise from the bottom any more; the wall opens at several places once the content is in
  vec2 cp = vec2(gl_FragCoord.x, view.y * dpr - gl_FragCoord.y) / dpr;
  float A = wallAppear(cp);
  if (A <= 0.0) { gl_FragColor = vec4(0.0); return; }
  vec2 UV = vUV;
  vec4 S = surfAt(UV);
  float zR = zAt(UV + vec2(hStep, 0.0)), zL = zAt(UV - vec2(hStep, 0.0));
  float zD = zAt(UV + vec2(0.0, hStep)), zT = zAt(UV - vec2(0.0, hStep));
  float zu = (zR - zL) / (2.0 * hStep), zv = (zD - zT) / (2.0 * hStep);
  float k = S.y, ck = crisp(k), rel = mix(S.w, S.z, ck);
  // round 6 (fahmi Dec 1 15:29, "detail like hover 3d at home page", "retakan, bagian yang pecah, wall texture, bagian yang
  // tidak rata"): the hero's stone made the hero's way (tools/stone.py on the pillar's own carving, plus cracks, broken
  // flakes, pits, broad unevenness): the wall's fine slope always, the carving's as it sharpens, and each one's own tone
  vec2 bUV = UV / tile;
  vec4 dc = texture2D(carveMap, bUV);                                      // (round 9: the wall's bake is gone)
  vec2 sc = ck * (dc.rg - 0.5) * 2.0 * slopeK.y;
  float th = atan(vW.x, vW.z);
  vec3 Nr = vec3(sin(th), 0.0, cos(th)), T = vec3(cos(th), 0.0, -sin(th)), B = vec3(0.0, 1.0, 0.0);
  vec3 Nf = normalize(Nr - zu * T + zv * B);                               // the carving's form (tile V runs down: up is -V)
  vec3 Nw = Nf;                                                            // (round 9: no made-up wall unevenness)
  vec3 Nd = normalize(Nr - (zu + detK * sc.x) * T + (zv + detK * sc.y) * B);   // + the carving's own detail
  vec3 Ld = normalize(lightDir);
  float ndl = dot(Nw, Ld);
  float sh = ndl > 0.0 ? shadowAt(vW, Nw, ndl) : 1.0;
  float lf = 0.4 + 0.6 * max(ndl, 0.0) * mix(1.0, sh, shAmt);
  float lf0 = 0.4 + 0.6 * max(dot(Nr, Ld), 0.0);
  float gain = (softC + formK * ck) * (1.0 - swellDim * smoothstep(0.0, 0.1, k) * (1.0 - ck));   // (round 8)
  float shade = max(1.0 + gain * (lf / max(lf0, 0.05) - 1.0), 0.2);
  // the stone's fine detail in the hero's light (make_hero.py: FILL .59 + KEY 1.32 / pi on matte stone, sun (-.55, .62, 1.6))
  vec3 Lh = normalize(heroSun);
  shade *= (heroFill + heroKey * max(dot(Nd, Lh), 0.0)) / (heroFill + heroKey * max(dot(Nf, Lh), 0.0));
  float roundD = mix(0.55, 1.0, smoothstep(0.25, 1.0, Nr.z));
  // ONE surface (round 6: "it must same surface"): the wall and the carving are the same stone, the same light; the
  // carving turns grey only as it comes out crisp, on its own sharp outline (no grey haze round the swelling)
  float fold = 1.0 - clamp(max(S.w - rel, 0.0) * cavK, 0.0, 0.55) * k;     // (its hollows, as it sharpens: a touch darker)
  float thA = 0.5 - breakup * clamp((S.z - S.w) / 3.0, -1.0, 1.0);
  float obj = smoothstep(1.0, 5.0, S.z);
  float a = smoothstep(gateA, gateB, k + edge * (0.5 - thA)) * obj * hover;   // (none at rest, k 0)
  float tone = 1.0 + toneK * a * (dc.b - 0.5);
  vec3 stoneW = texture2D(wallMap, UV * wallK).rgb * dustTone;            // (round 9: the room's stone, as round 5)
  vec3 c = stoneW * mix(1.0, fold, a) * tone * shade * roundD;
  // (a dither of half a level: the wall is dark, 0 to ~15 of 255, so a soft spread would show its steps as rings)
  float dn = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  gl_FragColor = vec4(max(c * A + dn / 255.0 * min(A * 4.0, 1.0), 0.0), A);   // (premultiplied)
}
`,de=`// (archive/cta-balloon2.html) the trail ON THE COLUMN (U round it x V over a ring of two tile heights), so what came out
// stays with the stone as the column turns and drifts; one step a frame, two brushes: the cursor (a, b) and the wanderer
// (a2, b2), a slow hidden spot that drifts on its own (fahmi Nov 30 13:20: "random auto hover running to trigger user").
// Only the spot comes out (14:51: "the hovering area more smaller like my reference"): no spreading along the pieces.
// r = seconds left (holdS where a brush is now, less at its soft edge, counting down); g = how far out, following its
// target on a critically damped spring (eases in and out, no jolt): out quick (wUp), back slower (wDown); b = g's speed.
// Dec 2 10:11 WIB (fahmi, rec 10.06.45, Immersive Garden's home: "make the hovering automation like random shape not just
// circle"): the wanderer's brush is not round any more. Its reach is broken by a slow noise fixed ON the stone (so a
// stroke's torn edge stays where it is drawn, and turns away with the column) and swells and thins along the way (gW, from
// the wanderer); a = how much of what is out here the wanderer made (there the carving leads the edge: balloon-common.glsl).
// The cursor's brush stays round.
precision highp float;
uniform sampler2D prev;
uniform vec2 ring, a, b, a2, b2;         // the ring (texels); each brush's last point and this one (b unwrapped near a)
uniform vec2 nCell;                      // the noise's cells round the ring (whole numbers: it wraps with the ring)
uniform float on, on2, rFull, rZero, fx, fx2, dt, holdS, fadeS, wUp, wDown;
uniform float gW, gLo, gHi, gWarp, gUp; // the wanderer: its width now; its reach where the noise is low / high; the edge's warp; its own (slower) swell
varying vec2 vUv;
// how far this texel is from a brush's stroke (texels, round the column foreshortened toward its sides)
float segD(vec2 p, vec2 A, vec2 Bp, float f) {
  vec2 d = p - A;
  d -= ring * floor(d / ring + 0.5);                                       // (the nearest copy: the ring wraps)
  vec2 S = vec2(f, 1.0), ab = (Bp - A) * S, dq = d * S;
  float t = clamp(dot(dq, ab) / max(dot(ab, ab), 1e-3), 0.0, 1.0);
  return length(dq - ab * t);
}
// value noise on the ring, wrapping with it (P: its cells round the ring at this scale)
float hash(vec2 i, vec2 P) { i = mod(i, P); return fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 x, vec2 P) {
  vec2 i = floor(x), f = fract(x), u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash(i, P), hash(i + vec2(1.0, 0.0), P), u.x), mix(hash(i + vec2(0.0, 1.0), P), hash(i + vec2(1.0, 1.0), P), u.x), u.y);
}
float fbm(vec2 x, vec2 P) {                       // (10:32: two octaves, the finest dropped: no tiny bits flicking)
  return 0.65 * vnoise(x, P) + 0.35 * vnoise(x * 2.0 + 17.3, P * 2.0);
}
void main() {
  vec2 p = vUv * ring, q = vUv * nCell;
  float tc = on * (1.0 - smoothstep(rFull, rZero, segD(p, a, b, fx)));
  // the wanderer: its edge pushed about by a warp, its reach (x its width now) from the noise: thin here, wide there
  vec2 wp = p + gWarp * rZero * (vec2(vnoise(q * 2.0 + 5.1, nCell * 2.0), vnoise(q * 2.0 + 9.7, nCell * 2.0)) - 0.5);
  float s = gW * mix(gLo, gHi, smoothstep(0.28, 0.72, fbm(q, nCell)));
  float tg = on2 * (1.0 - smoothstep(rFull * s, rZero * s, segD(wp, a2, b2, fx2)));
  float touch = max(tc, tg);
  vec4 p0 = texture2D(prev, vUv);
  float m = max(touch * holdS, p0.r - dt);
  float tgt = smoothstep(0.0, fadeS, m);
  float own = mix(p0.a, tg / max(tc + tg, 1e-4), smoothstep(0.0, 0.2, touch));   // (whose: 1 the wanderer's, 0 the cursor's)
  float w = tgt > p0.g ? mix(wUp, gUp, own) : wDown;                    // (10:32: the wanderer's swells slower, as the ref's)
  float y = p0.g - tgt, c = p0.b + w * y, e = exp(-w * dt);
  gl_FragColor = vec4(max(m, 0.0), tgt + (y + c * dt) * e, (p0.b - w * c * dt) * e, own);
}
`,fe=b+`
`+x,pe=b+`
`+ue,S=`/cta-column/`,me=`/cta-column/wall.webp`,C=Math.PI*2,w={speed:[18,28],refWidth:1800,camD:12,edgeAngle:65,portrait:1.4,light:[-.6,.64,.24],vslope:1.5556,dprMax:1.5,smallBelow:1100},T={depthK:1.25,hTop:42,softC:2,shAmt:.9,cavK:.06,formLift:.65,shadow:2048,shadowSmall:1024,shadowR:9,gridS:6,gridSSmall:12,hStep:.5,hStepSmall:1,rFull:.06,rZero:.13,holdS:.8,fadeS:.5,wUp:6,wDown:5,dust:[.5,.5,.5],dustBlack:[.35,.35,.35],look:{formK:4.5,swellDim:.7,toneK:1,detK:1,heroSun:[-.55,.62,1.6],heroFill:.59,heroKey:.42,gateA:.55,gateB:.9,edge:.3,breakup:.3},lookBlack:{formK:4.5,swellDim:.7,toneK:1,detK:1,heroSun:[-.55,.62,1.6],heroFill:.59,heroKey:.42,gateA:.55,gateB:.9,edge:.3,breakup:.3},wander:{speed:.13,turn:1.5,margin:[.1,.16],minLeg:.4,wob:1.1},shape:{lo:.5,hi:1.55,cell:1,warp:.5,w:[.6,1.4],wS:[.7,1.8],lead:.6,wUp:4}},E={inS:1.6,outS:.4},he=`varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy * 2.0 - 1.0, 0.0, 1.0); }`,D=(e,t)=>(e%t+t)%t;function O({section:b,bg:x,black:ue=!1}){let O=!!(window.matchMedia&&window.matchMedia(`(hover: hover) and (pointer: fine)`).matches),k=!y,A=null,ge=null,j=null,M=null,_e=null,ve=null,ye=null,N=null,be=null,xe=``,P={offU:0,offV:0,s:4,nu:1},F=null,Se=null,Ce=null,we=null,Te=null,Ee=!1,I=!1,L=!1,R=0,De=0,Oe=!1,z=0,B=0,ke=!1,V=+!k,H=1,U=0,Ae=-1,je=null,Me=()=>{let e=Math.round(V*V*H*1e3)/1e3;e!==Ae&&(Ae=e,x.style.setProperty(`--wall-a`,e));let t=V>0||U>0;t!==je&&(je=t,x.style.visibility=t?``:`hidden`)};Me();let W=8192,G=1152,K=W/C,q=1,J=1,Y=1,Ne={frames:0,ms:0},X={cx:0,cy:0,on:!1,touch:!1,first:!0,last:null},Z={x:0,y:0,hx:1,hy:0,tx:0,ty:0,init:!1,last:null,off:!1,t:0,ph:[0,0],w:1,wT:1,wN:0},Pe=e=>{X.cx=e.clientX,X.cy=e.clientY,X.on=!0,X.touch=e.pointerType!==`mouse`,L&&$()},Fe=()=>{X.on=!1};addEventListener(`pointermove`,Pe,{passive:!0}),addEventListener(`pointerdown`,Pe,{passive:!0}),addEventListener(`pointerup`,e=>{e.pointerType!==`mouse`&&Fe()}),addEventListener(`pointercancel`,Fe),addEventListener(`pointerout`,e=>{e.relatedTarget||Fe()}),addEventListener(`blur`,Fe);let Ie=document.createElement(`canvas`);Ie.setAttribute(`aria-hidden`,`true`),Ie.style.cssText=`position:absolute;inset:0;width:100%;height:100%;display:block`,x.appendChild(Ie);let Le=window.requestIdleCallback?e=>requestIdleCallback(e,{timeout:2e3}):e=>setTimeout(e,50),Re=()=>new Promise(e=>Le(e)),ze=()=>{let e=window.innerHeight;return Math.min(Math.max((e-b.getBoundingClientRect().top)/e,0),1)},Be=b.querySelector(`.cta-mail`),Ve=-1;function He(){if(!Be)return;let e=y?1:Math.min(Math.max((ze()-.45)/.5,0),1);if(e===Ve)return;Ve=e;let t=Be.style;if(e>=1){t.transition=t.color=t.webkitTextStroke=t.backgroundImage=t.webkitBackgroundClip=t.backgroundClip=t.webkitMaskImage=t.maskImage=``;return}let n=e*159,r=n,i=n-45;t.transition=`none`,t.color=`transparent`,t.webkitTextStroke=`0.6px rgba(232, 228, 222, 0.5)`,t.backgroundImage=`linear-gradient(90deg, rgba(232, 228, 222, 0.86) ${i-14}%, rgba(232, 228, 222, 0) ${i}%)`,t.webkitBackgroundClip=t.backgroundClip=`text`,t.webkitMaskImage=t.maskImage=`linear-gradient(90deg, #000 ${r-14}%, transparent ${r}%)`}Be&&(addEventListener(`scroll`,He,{passive:!0}),addEventListener(`resize`,He),He());async function Ue(e,t){let n=await fetch(e).then(t=>{if(!t.ok)throw Error(e+` `+t.status);return t.blob()}),r=await createImageBitmap(n,{imageOrientation:`none`,premultiplyAlpha:`none`,colorSpaceConversion:`none`}),i=new s(r);return i.flipY=!1,i.colorSpace=``,i.wrapS=i.wrapT=l,i.generateMipmaps=t,i.minFilter=t?m:ce,i.magFilter=ce,i.needsUpdate=!0,i}async function We(e,t,n){let r=await fetch(e);if(!r.ok)throw Error(e+` `+r.status);let i=await new Response(r.body.pipeThrough(new DecompressionStream(`gzip`))).arrayBuffer(),a=new Uint16Array(i),o=new re(a,t,n,c,oe);return o.wrapS=o.wrapT=l,o.mipmaps=await Ge(a,t,n),o.minFilter=m,o.magFilter=ce,o.generateMipmaps=!1,o.flipY=!1,o.colorSpace=``,o.needsUpdate=!0,o}async function Ge(e,t,n){let r=performance.now(),i=O?null:()=>performance.now()-r<5?null:new Promise(e=>setTimeout(e,4)).then(()=>{r=performance.now()}),a=ne.fromHalfFloat,o=ne.toHalfFloat,s=[{data:e,width:t,height:n}],c,l=t,u=n;if(!i)c=Float32Array.from(e,a);else{c=new Float32Array(e.length);for(let t=0;t<e.length;t++)if(c[t]=a(e[t]),(t&8191)==8191){let e=i();e&&await e}}for(;l>1||u>1;){let e=Math.max(1,l>>1),t=Math.max(1,u>>1),n=l/e,r=u/t,a=new Float32Array(e*t*2),d=new Uint16Array(e*t*2);for(let s=0;s<t;s++){let t=Math.floor(s*r),f=Math.min(Math.ceil((s+1)*r),u);for(let r=0;r<e;r++){let i=Math.floor(r*n),u=Math.ceil((r+1)*n),p=0,m=0,h=0;for(let e=t;e<f;e++)for(let t=i;t<u;t++){let n=(e*l+t%l)*2;p+=c[n],m+=c[n+1],h++}let g=(s*e+r)*2;a[g]=p/h,a[g+1]=m/h,d[g]=o(p/h),d[g+1]=o(m/h)}if(i){let e=i();e&&await e}}s.push({data:d,width:e,height:t}),c=a,l=e,u=t}return s}function Ke(e,t){let n=new Float32Array((e+1)*(t+1)*3),r=0;for(let i=0;i<=t;i++)for(let t=0;t<=e;t++)n[r++]=t,n[r++]=i,n[r++]=0;let i=new Uint32Array(e*t*6),a=0;for(let n=0;n<t;n++)for(let t=0;t<e;t++){let r=n*(e+1)+t,o=r+1,s=r+e+1,c=s+1;i[a++]=r,i[a++]=s,i[a++]=o,i[a++]=o,i[a++]=s,i[a++]=c}let o=new te;return o.setAttribute(`position`,new h(n,3)),o.setIndex(new h(i,1)),o}async function qe(){if(!(Ee||I)){Ee=!0;try{let[s,m]=await Promise.all([`balloon.json`,`bake.json`].map(e=>fetch(S+e).then(e=>e.json())));[W,G]=s.tile,K=W/C,A=new ie({canvas:Ie,antialias:O,alpha:!0,premultipliedAlpha:!0,powerPreference:`high-performance`}),A.setClearColor(0,0),Oe=x.clientWidth*Math.min(window.devicePixelRatio||1,w.dprMax)<w.smallBelow||!O;let[h,ne,re,b,E]=await Promise.all([We(S+`egg.f16z`,...s.egg),We(S+`mea.f16z`,...s.mea),Ue(me,!0),O?Je(s):Xe([0,0],c,oe,Uint16Array),O?Ye():Xe([128,128,128,255],ee,le,Uint8Array)]);h.wrapT=ne.wrapT=g,re.wrapT=se,P.s=Oe?T.gridSSmall:T.gridS;let D=Oe?T.shadowSmall:T.shadow;be=new f(D,D,{depthBuffer:!0,depthTexture:new v(D,D),minFilter:d,magFilter:d,generateMipmaps:!1}),M={eggMap:{value:h},meaMap:{value:ne},sceneMap:{value:b},sceneN:{value:new p(s.sc[2],s.sc[0],s.sc[1])},sceneLod:{value:0},trailMap:{value:null},wallMap:{value:re},carveMap:{value:E},brkMax:{value:m.brkMax},slopeK:{value:new e(...m.slope)},shadowMap:{value:be.depthTexture},tile:{value:new e(W,G)},phi:{value:0},vAbs:{value:0},depthK:{value:T.depthK},kMin:{value:+!!y},cellLod:{value:0},grid0:{value:new e},gridS:{value:P.s},wallK:{value:new e(.001,.001)},view:{value:new e(1,1)},dpr:{value:1},riseK:{value:1},bgU:{value:V},bgK:{value:H},softC:{value:T.softC},shAmt:{value:T.shAmt},cavK:{value:T.cavK},shadowR:{value:T.shadowR},formLift:{value:T.formLift},shadowTexel:{value:1/D},shBias:{value:5e-4},nOff:{value:.003},hStep:{value:Oe?T.hStepSmall:T.hStep},lightDir:{value:new p(...w.light).normalize()},lightVP:{value:new u},dustTone:{value:new p(...ue?T.dustBlack:T.dust)},counts:{value:new a(...s.n)},hover:{value:+!y},lead:{value:new e(T.shape.lead,T.hTop)},...Object.fromEntries(Object.entries(ue?T.lookBlack:T.look).map(([e,t])=>[e,{value:Array.isArray(t)?new p(...t):t}]))};let k=new o({uniforms:M,vertexShader:fe,fragmentShader:pe,side:2}),xe=new o({uniforms:M,vertexShader:fe,fragmentShader:`void main() { gl_FragColor = vec4(1.0); }`,side:2});ge=new i,ye=new i,j=new n(30,1,w.camD-1.4,w.camD+1.2),j.position.set(0,0,w.camD),N=new r(-1,1,1,-1,.1,10);let Ee=Ke(1,1);_e=new t(Ee,k),_e.frustumCulled=!1,ge.add(_e),ve=new t(Ee,xe),ve.frustumCulled=!1,ye.add(ve),Te=new ae;let L=new te;L.setAttribute(`position`,new _([0,0,0,1,0,0,0,1,0,1,1,0],3)),L.setAttribute(`uv`,new _([0,0,1,0,0,1,1,1],2)),L.setIndex([0,1,2,2,1,3]),Ce=new o({uniforms:{prev:{value:null},ring:{value:new e(W,2*G)},a:{value:new e},b:{value:new e},a2:{value:new e},b2:{value:new e},on:{value:0},on2:{value:0},rFull:{value:1},rZero:{value:2},fx:{value:1},fx2:{value:1},dt:{value:0},holdS:{value:T.holdS},fadeS:{value:T.fadeS},wUp:{value:T.wUp},wDown:{value:T.wDown},nCell:{value:new e(1,1)},gW:{value:1},gLo:{value:T.shape.lo},gHi:{value:T.shape.hi},gWarp:{value:T.shape.warp},gUp:{value:T.shape.wUp}},vertexShader:he,fragmentShader:de,depthTest:!1,depthWrite:!1}),we=new i;{let e=new t(L,Ce);e.frustumCulled=!1,we.add(e)}let R={type:oe,format:ee,minFilter:ce,magFilter:ce,depthBuffer:!1,generateMipmaps:!1};F=new f(W/8,2*G/8,R),Se=new f(W/8,2*G/8,R);for(let e of[F,Se])e.texture.wrapS=e.texture.wrapT=l,A.setRenderTarget(e),A.clear();A.setRenderTarget(null),M.trailMap.value=F.texture,z=819.2/W*C,B=691.2;for(let e of[h,ne,re,b,E])await Re(),A.initTexture(e);await Re(),I=!0,et(),A.compile(ge,j),A.compile(ye,N),await Re(),Q(),$()}catch(e){console.warn(`cta balloon:`,e)}Ee=!1,I&&!O&&$e()}}let Je=async e=>{let t=await We(S+`scenes.f16z`,e.sc[0],e.sc[1]);return t.wrapS=t.wrapT=g,t},Ye=()=>Ue(S+(O?`carve.webp`:`carve-m.webp`),!0);function Xe(e,t,n,r){let i=new re(new r(e),1,1,t,n);return i.colorSpace=``,i.needsUpdate=!0,i}let Ze=!1,Qe=[`sceneMap`,`carveMap`];async function $e(){if(!Ze&&Qe.length){Ze=!0;try{for(;Qe.length;){let e=Qe[0],t=await(e===`sceneMap`?Je({sc:[M.sceneN.value.y,M.sceneN.value.z]}):Ye());await Re(),A.initTexture(t);let n=M[e].value;M[e].value=t,n.dispose(),Qe.shift(),L&&Q()}}catch(e){console.warn(`cta balloon:`,e)}Ze=!1}}function et(){if(!I)return;let e=x.clientWidth,t=x.clientHeight,n=Math.min(window.devicePixelRatio||1,w.dprMax);A.setPixelRatio(n),A.setSize(e,t,!1),M.view.value.set(e,t),M.dpr.value=n;let r=w.edgeAngle*Math.PI/180;J=(w.camD-Math.cos(r))/Math.sin(r),q=Math.max(e,w.portrait*t)/2,j.fov=2*Math.atan(t/2/q/J)*180/Math.PI,j.aspect=e/t,j.updateProjectionMatrix(),Y=q*J/(w.camD-1)/K,M.cellLod.value=Math.max(0,Math.log2(5/(Y*n))),M.sceneLod.value=Math.max(0,Math.log2(1/(Y*n)));{let e=M.wallMap.value.image,t=e.width/e.height,n=Math.max(1,Math.round(W*Y/(window.innerHeight*t)));M.wallK.value.set(n/W,n/W*t)}let i=tt(e,t/2,!0),a=i?Math.abs(i.th):r,o=t/2/q*(w.camD-Math.cos(a))/J*K*1.04+24,s=M.lightDir.value,c=(a+.05)*K,l=(T.hTop*T.depthK+12)*Math.hypot(s.x,s.y)/s.z,u=P.s;P.offU=c+l,P.offV=o+l;let d=Math.ceil((2*c+l)/u)+1,f=Math.ceil((2*o+l)/u)+1,m=f+Math.ceil(d*G/W)+1;P.nu=d;let h=d+`x`+m;h!==xe&&(xe=h,_e.geometry.dispose(),_e.geometry=ve.geometry=Ke(d,m));{let e=M.lightDir.value,t=new p(0,0,.7);N.position.copy(t).addScaledVector(e,4),N.up.set(0,1,0),N.lookAt(t),N.updateMatrixWorld(!0);let n=N.matrixWorldInverse,r=new p,i=-(P.offU+u)/K,a=(d*u-P.offU)/K,o=(P.offV+u)/K,s=-(f*u-P.offV)/K,c=1+(T.hTop*T.depthK+4)/K,l=1/0,m=-1/0,h=1/0,g=-1/0,_=1/0,v=-1/0;for(let e=0;e<=32;e++)for(let t of[o,s])for(let o of[1,c]){let s=i+(a-i)*e/32;r.set(o*Math.sin(s),t,o*Math.cos(s)).applyMatrix4(n),l=Math.min(l,r.x),m=Math.max(m,r.x),h=Math.min(h,r.y),g=Math.max(g,r.y),_=Math.min(_,r.z),v=Math.max(v,r.z)}N.left=l,N.right=m,N.bottom=h,N.top=g,N.near=-v-.05,N.far=-_+.05,N.updateProjectionMatrix(),M.lightVP.value.multiplyMatrices(N.projectionMatrix,N.matrixWorldInverse);let ee=Math.max(m-l,g-h)/be.width;M.shadowTexel.value=1/be.width,M.nOff.value=.6*T.shadowR*ee,M.shBias.value=1.5/K/(N.far-N.near)}let g=Ce.uniforms,_=O?e:2.3*e;g.rFull.value=T.rFull*_/Y,g.rZero.value=T.rZero*_/Y;let v=T.shape.cell*g.rZero.value;g.nCell.value.set(Math.max(1,Math.round(W/v)),Math.max(1,Math.round(2*G/v)))}function tt(e,t,n){let r=x.clientWidth,i=x.clientHeight,a=(e-r/2)/q,o=(i/2-t)/q,s=Math.hypot(a,o,J),c=a/s,l=o/s,u=-J/s,d=w.camD,f=c*c+u*u,p=2*d*u,m=d*d-1,h=p*p-4*f*m;if(h<0)return null;let g=(-p-Math.sqrt(h))/(2*f),_=g*c,v=g*l,ee=d+g*u,te=Math.atan2(_,ee);return n?{th:te}:{U:(te+z)*K,V:B-v*K,th:te}}function nt(e){let t=x.clientWidth,n=x.clientHeight,r=T.wander,i=()=>{for(let e=0;e<12;e++){let i=t*(r.margin[0]+Math.random()*(1-2*r.margin[0])),a=n*(r.margin[1]+Math.random()*(1-2*r.margin[1]));if(Math.hypot(i-Z.x,a-Z.y)>r.minLeg*t||e===11){Z.tx=i,Z.ty=a;return}}},a=T.shape,o=e=>e[0]+Math.random()*(e[1]-e[0]);if(!Z.init){Z.x=t*.72,Z.y=n*.3;let e=Math.random()*C;Z.hx=Math.cos(e),Z.hy=Math.sin(e),Z.ph=[Math.random()*C,Math.random()*C],Z.w=Z.wT=o(a.w),Z.wN=o(a.wS),i(),Z.init=!0}Math.hypot(Z.tx-Z.x,Z.ty-Z.y)<.05*t&&i(),Z.t+=e,Z.wN-=e,Z.wN<=0&&(Z.wT=o(a.w),Z.wN=o(a.wS)),Z.w+=(Z.wT-Z.w)*(1-Math.exp(-2.5*e));let s=Math.atan2(Z.hy,Z.hx),c=Math.atan2(Z.ty-Z.y,Z.tx-Z.x)-s;c-=C*Math.round(c/C);let l=r.wob*(.6*Math.sin(Z.t*1.3+Z.ph[0])+.4*Math.sin(Z.t*.55+Z.ph[1])),u=s+Math.max(-r.turn*e,Math.min(r.turn*e,c))+l*e,d=r.speed*t;Z.hx=Math.cos(u),Z.hy=Math.sin(u),Z.x+=Z.hx*d*e,Z.y+=Z.hy*d*e,(Z.x<0||Z.x>t||Z.y<0||Z.y>n)&&(Z.x=Math.min(Math.max(Z.x,0),t),Z.y=Math.min(Math.max(Z.y,0),n),i())}function rt(e,t,n,r,i,a){let o=tt(t,n);if(!o)return e.last=null,0;let s=2*G,c=e.last||o,l=o.U-c.U,u=o.V-c.V;l-=W*Math.round(l/W),u-=s*Math.round(u/s);let d=D(c.U,W),f=D(c.V,s);return r.set(d,f),i.set(d+l,f+u),Ce.uniforms[a].value=Math.max(Math.cos(o.th),.3),e.last=o,1}function it(e){if(y)return;let t=x.clientWidth,n=x.clientHeight,r=Ce.uniforms,i=0;if(X.on&&(O||X.touch)){let e=x.getBoundingClientRect(),a=X.cx-e.left,o=X.cy-e.top;a>-.2*t&&a<1.2*t&&o>-.2*n&&o<1.2*n&&(X.first&&(X.last=null),i=rt(X,a,o,r.a.value,r.b.value,`fx`))}i||(X.last=null),X.first=!i,nt(e),r.on.value=i,r.on2.value=Z.off?0:rt(Z,Z.x,Z.y,r.a2.value,r.b2.value,`fx2`),r.gW.value=Z.w,Z.off&&(Z.last=null),r.dt.value=e,r.prev.value=F.texture,A.setRenderTarget(Se),A.render(we,Te),A.setRenderTarget(null),[F,Se]=[Se,F],M.trailMap.value=F.texture}function Q(){if(Me(),!I)return;let e=performance.now(),t=P.s;M.phi.value=z,M.vAbs.value=B;let n=t*Math.floor((z*K-P.offU)/t);M.grid0.value.set(n,t*Math.floor((B-P.offV-(n+P.nu*t)*G/W)/t)),M.riseK.value=ze(),M.bgU.value=V,M.bgK.value=H,A.setRenderTarget(be),A.render(ye,N),A.setRenderTarget(null),A.render(ge,j),Ne.frames++,Ne.ms=performance.now()-e}function at(){let e=q*J/(w.camD-1);return w.speed[0]*(x.clientWidth/w.refWidth)/(C*e/W)}function ot(e){if(R=0,!(L||U<0)||document.hidden||!I){De=0;return}if(!O&&k&&V<=0&&U<=0){Me(),De=0;return}let t=Math.min(.05,Math.max(.001,(e-(De||e))/1e3));if(De=e,k&&!ke){let e=at();z=D(z+e/W*C*t,C),B+=e*w.vslope*t}U>0?(V=Math.min(V+t/E.inS,1),H=Math.min(H+t/E.outS,1),V>=1&&H>=1&&(U=0)):U<0&&(H=Math.max(H-t/E.outS,0),H<=0&&(V=0,H=1,U=0)),it(t),Q(),k?R=requestAnimationFrame(ot):De=0}function $(){!R&&(L||U<0)&&!document.hidden&&I&&(R=requestAnimationFrame(ot))}let st=new IntersectionObserver(e=>{e.some(e=>e.isIntersecting)&&(qe(),st.disconnect())},{rootMargin:`100% 0px`});st.observe(b);{let e=()=>{window.scrollY>=3*window.innerHeight-1&&(removeEventListener(`scroll`,e),setTimeout(()=>Le(qe),400))};addEventListener(`scroll`,e,{passive:!0}),e()}k||addEventListener(`scroll`,()=>{L&&I&&Q()},{passive:!0}),new IntersectionObserver(e=>{L=e.some(e=>e.isIntersecting),!L&&k&&(V>0&&I?(U>=0&&(U=-1),$()):(V=0,H=1,U=0,Me())),L&&(et(),Q(),$(),O||(I?$e():qe()))}).observe(b),document.addEventListener(`visibilitychange`,()=>{document.hidden||$()}),window.addEventListener(`resize`,()=>{I&&(et(),Q())},{passive:!0}),b.addEventListener(`cta:wall`,e=>{k&&(U=e.detail>0?1:-1,$())});let ct={setOffset(e,t){z=D(e/W*C,C),B=t,Q()},set(e,t){M[e].value&&M[e].value.set?M[e].value.set(...t):M[e].value=t,Q()},draw:Q,pause(e){ke=!!e},get uniforms(){return M},get state(){return{bgU:V,bgK:H,bgDir:U,loaded:I,inView:L,raf:!!R,frames:Ne.frames,ms:Ne.ms,turn:z,vAbs:B,small:Oe,grid:xe,ghost:[Z.x,Z.y],ghostW:Z.w,fine:O,ptr:[X.cx,X.cy,X.on]}},ghost(e){Z.off=!e},bgAt(e){V=Math.min(Math.max(e,0),1),H=1,U=0,Q()},spot(e,t,n,r=.05,i=!0){let a=x.getBoundingClientRect();X.cx=a.left+e,X.cy=a.top+t,X.on=!0,X.touch=!1;for(let e=0,t=Math.max(1,Math.round(n/r));e<t;e++)it(r);i&&Q()},leave(e,t=.05){X.on=!1;for(let n=0,r=Math.max(1,Math.round(e/t));n<r;n++)it(t);Q()}};return window.__ctaWall=ct,ct}export{O as createBalloonWall};