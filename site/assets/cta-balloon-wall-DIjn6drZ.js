import{$ as e,A as t,Bt as n,C as r,Ct as i,Et as a,Ft as o,G as s,It as c,Lt as l,Mt as u,O as d,Q as f,Rt as p,S as m,Tt as h,W as g,_,at as v,bt as ee,dt as te,h as ne,it as re,m as ie,p as ae,r as oe,s as se,ut as ce,w as le,xt as ue}from"./stone.frag-CFZ1tMkF.js";import{_ as de}from"./intro-text-DrxGSDR_.js";var y=`// Round 6 (fahmi Dec 1 15:29): the carving's broken corners come from the stone bake (carveMap A, tmp/cta-balloon-3011/bake6).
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
`,b=`// the column's mesh: vertex (i, j) of a grid fixed to the column's own lattice (grid0 moves in whole steps as the column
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
`,fe=`// Round 9 (fahmi Dec 1 17:30, rec 17.28.45: "remove the wall textture that you create with code and make it just implement it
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
`,pe=`// (archive/cta-balloon2.html) the trail ON THE COLUMN (U round it x V over a ring of two tile heights), so what came out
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
`,me=y+`
`+b,he=y+`
`+fe,ge=`/cta-column/`,_e=`/cta-column/wall.webp`,x=Math.PI*2,S={speed:[18,28],refWidth:1800,camD:12,edgeAngle:65,portrait:1.4,light:[-.6,.64,.24],vslope:1.5556,dprMax:1.5,smallBelow:1100},C={depthK:1.25,hTop:42,softC:2,shAmt:.9,cavK:.06,formLift:.65,shadow:2048,shadowSmall:1024,shadowR:9,gridS:6,gridSSmall:12,hStep:.5,hStepSmall:1,rFull:.06,rZero:.13,holdS:.8,fadeS:.5,wUp:6,wDown:5,dust:[.5,.5,.5],dustPhone:[.62,.62,.62],dustBlack:[.35,.35,.35],look:{formK:4.5,swellDim:.7,toneK:1,detK:1,heroSun:[-.55,.62,1.6],heroFill:.59,heroKey:.42,gateA:.55,gateB:.9,edge:.3,breakup:.3},lookBlack:{formK:4.5,swellDim:.7,toneK:1,detK:1,heroSun:[-.55,.62,1.6],heroFill:.59,heroKey:.42,gateA:.55,gateB:.9,edge:.3,breakup:.3},wander:{speed:.13,turn:1.5,margin:[.1,.16],minLeg:.4,wob:1.1},shape:{lo:.5,hi:1.55,cell:1,warp:.5,w:[.6,1.4],wS:[.7,1.8],lead:.6,wUp:4}},w={inS:1.6,outS:.4,inPhone:.8},ve=`varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy * 2.0 - 1.0, 0.0, 1.0); }`,ye=(e,t)=>(e%t+t)%t;function be({section:y,bg:b,black:fe=!1,sleep:be=!1}){let T=!!(window.matchMedia&&window.matchMedia(`(hover: hover) and (pointer: fine)`).matches),E=!oe,D=null,xe=null,O=null,k=null,Se=null,Ce=null,we=null,A=null,Te=null,j=``,M={offU:0,offV:0,s:4,nu:1},N=null,P=null,Ee=null,De=null,Oe=null,ke=!1,F=!1,I=!1,L=0,Ae=0,je=!1,R=0,z=0,Me=!1,B=+!E,V=1,H=0,Ne=-1,Pe=null,U=()=>{let e=Math.round(B*B*V*1e3)/1e3;e!==Ne&&(Ne=e,b.style.setProperty(`--wall-a`,e));let t=B>0||H>0;t!==Pe&&(Pe=t,b.style.visibility=t?``:`hidden`)};U();let W=8192,G=1152,K=W/x,q=1,J=1,Fe=1,Ie={frames:0,ms:0},Y={cx:0,cy:0,on:!1,touch:!1,first:!0,last:null},X={x:0,y:0,hx:1,hy:0,tx:0,ty:0,init:!1,last:null,off:!1,t:0,ph:[0,0],w:1,wT:1,wN:0},Le=e=>{Y.cx=e.clientX,Y.cy=e.clientY,Y.on=!0,Y.touch=e.pointerType!==`mouse`,I&&Q()},Re=()=>{Y.on=!1};addEventListener(`pointermove`,Le,{passive:!0}),addEventListener(`pointerdown`,Le,{passive:!0}),addEventListener(`pointerup`,e=>{e.pointerType!==`mouse`&&Re()}),addEventListener(`pointercancel`,Re),addEventListener(`pointerout`,e=>{e.relatedTarget||Re()}),addEventListener(`blur`,Re);let ze=document.createElement(`canvas`);ze.setAttribute(`aria-hidden`,`true`),ze.style.cssText=`position:absolute;inset:0;width:100%;height:100%;display:block`,b.appendChild(ze);let Be=window.requestIdleCallback?e=>requestIdleCallback(e,{timeout:2e3}):e=>setTimeout(e,50),Ve=()=>new Promise(e=>Be(e)),He=()=>{let e=window.innerHeight;return Math.min(Math.max((e-y.getBoundingClientRect().top)/e,0),1)},Ue=y.querySelector(`.cta-mail`),We=-1;function Ge(){if(!Ue)return;let e=oe?1:Math.min(Math.max((He()-.45)/.5,0),1);if(e===We)return;We=e;let t=Ue.style;if(e>=1){t.transition=t.color=t.webkitTextStroke=t.backgroundImage=t.webkitBackgroundClip=t.backgroundClip=t.webkitMaskImage=t.maskImage=``;return}let n=e*159,r=n,i=n-45;t.transition=`none`,t.color=`transparent`,t.webkitTextStroke=`0.6px rgba(232, 228, 222, 0.5)`,t.backgroundImage=`linear-gradient(90deg, rgba(232, 228, 222, 0.86) ${i-14}%, rgba(232, 228, 222, 0) ${i}%)`,t.webkitBackgroundClip=t.backgroundClip=`text`,t.webkitMaskImage=t.maskImage=`linear-gradient(90deg, #000 ${r-14}%, transparent ${r}%)`}Ue&&(addEventListener(`scroll`,Ge,{passive:!0}),addEventListener(`resize`,Ge),Ge());async function Ke(e,t){let n=await fetch(e).then(t=>{if(!t.ok)throw Error(e+` `+t.status);return t.blob()}),r=await createImageBitmap(n,{imageOrientation:`none`,premultiplyAlpha:`none`,colorSpaceConversion:`none`}),a=new u(r);return a.flipY=!1,a.colorSpace=``,a.wrapS=a.wrapT=i,a.generateMipmaps=t,a.minFilter=t?s:g,a.magFilter=g,a.needsUpdate=!0,a}async function qe(e,n,r){let a=await fetch(e);if(!a.ok)throw Error(e+` `+a.status);let o=await new Response(a.body.pipeThrough(new DecompressionStream(`gzip`))).arrayBuffer(),c=new Uint16Array(o),l=new m(c,n,r,ue,t);return l.wrapS=l.wrapT=i,l.mipmaps=await Je(c,n,r),l.minFilter=s,l.magFilter=g,l.generateMipmaps=!1,l.flipY=!1,l.colorSpace=``,l.needsUpdate=!0,l}async function Je(e,t,n){let i=performance.now(),a=T?null:()=>performance.now()-i<5?null:new Promise(e=>setTimeout(e,4)).then(()=>{i=performance.now()}),o=r.fromHalfFloat,s=r.toHalfFloat,c=[{data:e,width:t,height:n}],l,u=t,d=n;if(!a)l=Float32Array.from(e,o);else{l=new Float32Array(e.length);for(let t=0;t<e.length;t++)if(l[t]=o(e[t]),(t&8191)==8191){let e=a();e&&await e}}for(;u>1||d>1;){let e=Math.max(1,u>>1),t=Math.max(1,d>>1),n=u/e,r=d/t,i=new Float32Array(e*t*2),o=new Uint16Array(e*t*2);for(let c=0;c<t;c++){let t=Math.floor(c*r),f=Math.min(Math.ceil((c+1)*r),d);for(let r=0;r<e;r++){let a=Math.floor(r*n),d=Math.ceil((r+1)*n),p=0,m=0,h=0;for(let e=t;e<f;e++)for(let t=a;t<d;t++){let n=(e*u+t%u)*2;p+=l[n],m+=l[n+1],h++}let g=(c*e+r)*2;i[g]=p/h,i[g+1]=m/h,o[g]=s(p/h),o[g+1]=s(m/h)}if(a){let e=a();e&&await e}}c.push({data:o,width:e,height:t}),l=i,u=e,d=t}return c}function Ye(e,t){let n=new Float32Array((e+1)*(t+1)*3),r=0;for(let i=0;i<=t;i++)for(let t=0;t<=e;t++)n[r++]=t,n[r++]=i,n[r++]=0;let i=new Uint32Array(e*t*6),a=0;for(let n=0;n<t;n++)for(let t=0;t<e;t++){let r=n*(e+1)+t,o=r+1,s=r+e+1,c=s+1;i[a++]=r,i[a++]=s,i[a++]=o,i[a++]=o,i[a++]=s,i[a++]=c}let o=new ie;return o.setAttribute(`position`,new ae(n,3)),o.setIndex(new ae(i,1)),o}async function Xe(){if(!(ke||F)){ke=!0;try{let[r,s]=await Promise.all([`balloon.json`,`bake.json`].map(e=>fetch(ge+e).then(e=>e.json())));[W,G]=r.tile,K=W/x;let[u,m,ae,de,y]=await Promise.all([qe(ge+`egg.f16z`,...r.egg),qe(ge+`mea.f16z`,...r.mea),Ke(_e,!0),T?et(r):nt([0,0],ue,t,Uint16Array),T?tt():nt([128,128,128,255],ee,o,Uint8Array)]);T||await Ze(),D=new se({canvas:ze,antialias:T,alpha:!0,premultipliedAlpha:!0,powerPreference:`high-performance`}),D.setClearColor(0,0),je=b.clientWidth*Math.min(window.devicePixelRatio||1,S.dprMax)<S.smallBelow||!T,u.wrapT=m.wrapT=_,ae.wrapT=re,M.s=je?C.gridSSmall:C.gridS;let w=je?C.shadowSmall:C.shadow;Te=new n(w,w,{depthBuffer:!0,depthTexture:new le(w,w),minFilter:v,magFilter:v,generateMipmaps:!1}),k={eggMap:{value:u},meaMap:{value:m},sceneMap:{value:de},sceneN:{value:new l(r.sc[2],r.sc[0],r.sc[1])},sceneLod:{value:0},trailMap:{value:null},wallMap:{value:ae},carveMap:{value:y},brkMax:{value:s.brkMax},slopeK:{value:new c(...s.slope)},shadowMap:{value:Te.depthTexture},tile:{value:new c(W,G)},phi:{value:0},vAbs:{value:0},depthK:{value:C.depthK},kMin:{value:+!!oe},cellLod:{value:0},grid0:{value:new c},gridS:{value:M.s},wallK:{value:new c(.001,.001)},view:{value:new c(1,1)},dpr:{value:1},riseK:{value:1},bgU:{value:B},bgK:{value:V},softC:{value:C.softC},shAmt:{value:C.shAmt},cavK:{value:C.cavK},shadowR:{value:C.shadowR},formLift:{value:C.formLift},shadowTexel:{value:1/w},shBias:{value:5e-4},nOff:{value:.003},hStep:{value:je?C.hStepSmall:C.hStep},lightDir:{value:new l(...S.light).normalize()},lightVP:{value:new f},dustTone:{value:new l(...fe?C.dustBlack:T?C.dust:C.dustPhone)},counts:{value:new p(...r.n)},hover:{value:+!oe},lead:{value:new c(C.shape.lead,C.hTop)},...Object.fromEntries(Object.entries(fe?C.lookBlack:C.look).map(([e,t])=>[e,{value:Array.isArray(t)?new l(...t):t}]))};let ye=new a({uniforms:k,vertexShader:me,fragmentShader:he,side:2}),be=new a({uniforms:k,vertexShader:me,fragmentShader:`void main() { gl_FragColor = vec4(1.0); }`,side:2});xe=new h,we=new h,O=new te(30,1,S.camD-1.4,S.camD+1.2),O.position.set(0,0,S.camD),A=new ce(-1,1,1,-1,.1,10);let E=Ye(1,1);Se=new e(E,ye),Se.frustumCulled=!1,xe.add(Se),Ce=new e(E,be),Ce.frustumCulled=!1,we.add(Ce),Oe=new ne;let j=new ie;j.setAttribute(`position`,new d([0,0,0,1,0,0,0,1,0,1,1,0],3)),j.setAttribute(`uv`,new d([0,0,1,0,0,1,1,1],2)),j.setIndex([0,1,2,2,1,3]),Ee=new a({uniforms:{prev:{value:null},ring:{value:new c(W,2*G)},a:{value:new c},b:{value:new c},a2:{value:new c},b2:{value:new c},on:{value:0},on2:{value:0},rFull:{value:1},rZero:{value:2},fx:{value:1},fx2:{value:1},dt:{value:0},holdS:{value:C.holdS},fadeS:{value:C.fadeS},wUp:{value:C.wUp},wDown:{value:C.wDown},nCell:{value:new c(1,1)},gW:{value:1},gLo:{value:C.shape.lo},gHi:{value:C.shape.hi},gWarp:{value:C.shape.warp},gUp:{value:C.shape.wUp}},vertexShader:ve,fragmentShader:pe,depthTest:!1,depthWrite:!1}),De=new h;{let t=new e(j,Ee);t.frustumCulled=!1,De.add(t)}let ke={type:t,format:ee,minFilter:g,magFilter:g,depthBuffer:!1,generateMipmaps:!1};N=new n(W/8,2*G/8,ke),P=new n(W/8,2*G/8,ke);for(let e of[N,P])e.texture.wrapS=e.texture.wrapT=i,D.setRenderTarget(e),D.clear();D.setRenderTarget(null),k.trailMap.value=N.texture,R=819.2/W*x,z=691.2;for(let e of[u,m,ae,de,y])await Ve(),D.initTexture(e);await Ve(),F=!0,ot(),D.compile(xe,O),D.compile(we,A),await Ve(),Z(),Q()}catch(e){console.warn(`cta balloon:`,e)}ke=!1,F&&!T&&at(),F&&be&&vt()}}function Ze(){return new Promise(e=>{let t=0,n=null,r=()=>{clearTimeout(t),removeEventListener(`scroll`,i),n&&n.disconnect(),e()},i=()=>{clearTimeout(t),t=setTimeout(r,1e3)};n=new IntersectionObserver(e=>{e.some(e=>e.isIntersecting)&&r()},{rootMargin:`100% 0px`}),n.observe(y),addEventListener(`scroll`,i,{passive:!0}),i()})}let Qe=!T&&Math.min(screen.width,screen.height)<600?``:null,$e=0,et=async e=>{let t=Qe!==null,n=await qe(ge+(t?`scenes-h.f16z`:`scenes.f16z`),t?e.sc[0]/2:e.sc[0],t?e.sc[1]/2:e.sc[1]);return n.wrapS=n.wrapT=_,$e=+!!t,n},tt=()=>Ke(ge+(T?`carve.webp`:Qe===null?`carve-m.webp`:`carve-p92.webp`),!0);function nt(e,t,n,r){let i=new m(new r(e),1,1,t,n);return i.colorSpace=``,i.needsUpdate=!0,i}let rt=!1,it=[`sceneMap`,`carveMap`];async function at(){if(!rt&&it.length){rt=!0;try{for(;it.length;){let e=it[0],t=await(e===`sceneMap`?et({sc:[k.sceneN.value.y,k.sceneN.value.z]}):tt());await Ve(),D.initTexture(t);let n=k[e].value;k[e].value=t,n.dispose(),it.shift(),e===`sceneMap`&&$e&&(k.sceneLod.value=Math.max(0,k.sceneLod.value-$e)),I&&Z()}}catch(e){console.warn(`cta balloon:`,e)}rt=!1}}function ot(){if(!F||$)return;let e=b.clientWidth,t=b.clientHeight,n=Math.min(window.devicePixelRatio||1,S.dprMax);D.setPixelRatio(n),D.setSize(e,t,!1),k.view.value.set(e,t),k.dpr.value=n;let r=S.edgeAngle*Math.PI/180;J=(S.camD-Math.cos(r))/Math.sin(r),q=Math.max(e,S.portrait*t)/2,O.fov=2*Math.atan(t/2/q/J)*180/Math.PI,O.aspect=e/t,O.updateProjectionMatrix(),Fe=q*J/(S.camD-1)/K,k.cellLod.value=Math.max(0,Math.log2(5/(Fe*n))),k.sceneLod.value=Math.max(0,Math.log2(1/(Fe*n))-$e);{let e=k.wallMap.value.image,t=e.width/e.height,n=Math.max(1,Math.round(W*Fe/(window.innerHeight*t)));k.wallK.value.set(n/W,n/W*t)}let i=st(e,t/2,!0),a=i?Math.abs(i.th):r,o=t/2/q*(S.camD-Math.cos(a))/J*K*1.04+24,s=k.lightDir.value,c=(a+.05)*K,u=(C.hTop*C.depthK+12)*Math.hypot(s.x,s.y)/s.z,d=M.s;M.offU=c+u,M.offV=o+u;let f=Math.ceil((2*c+u)/d)+1,p=Math.ceil((2*o+u)/d)+1,m=p+Math.ceil(f*G/W)+1;M.nu=f;let h=f+`x`+m;h!==j&&(j=h,Se.geometry.dispose(),Se.geometry=Ce.geometry=Ye(f,m));{let e=k.lightDir.value,t=new l(0,0,.7);A.position.copy(t).addScaledVector(e,4),A.up.set(0,1,0),A.lookAt(t),A.updateMatrixWorld(!0);let n=A.matrixWorldInverse,r=new l,i=-(M.offU+d)/K,a=(f*d-M.offU)/K,o=(M.offV+d)/K,s=-(p*d-M.offV)/K,c=1+(C.hTop*C.depthK+4)/K,u=1/0,m=-1/0,h=1/0,g=-1/0,_=1/0,v=-1/0;for(let e=0;e<=32;e++)for(let t of[o,s])for(let o of[1,c]){let s=i+(a-i)*e/32;r.set(o*Math.sin(s),t,o*Math.cos(s)).applyMatrix4(n),u=Math.min(u,r.x),m=Math.max(m,r.x),h=Math.min(h,r.y),g=Math.max(g,r.y),_=Math.min(_,r.z),v=Math.max(v,r.z)}A.left=u,A.right=m,A.bottom=h,A.top=g,A.near=-v-.05,A.far=-_+.05,A.updateProjectionMatrix(),k.lightVP.value.multiplyMatrices(A.projectionMatrix,A.matrixWorldInverse);let ee=Math.max(m-u,g-h)/Te.width;k.shadowTexel.value=1/Te.width,k.nOff.value=.6*C.shadowR*ee,k.shBias.value=1.5/K/(A.far-A.near)}let g=Ee.uniforms,_=T?e:2.3*e;g.rFull.value=C.rFull*_/Fe,g.rZero.value=C.rZero*_/Fe;let v=C.shape.cell*g.rZero.value;g.nCell.value.set(Math.max(1,Math.round(W/v)),Math.max(1,Math.round(2*G/v)))}function st(e,t,n){let r=b.clientWidth,i=b.clientHeight,a=(e-r/2)/q,o=(i/2-t)/q,s=Math.hypot(a,o,J),c=a/s,l=o/s,u=-J/s,d=S.camD,f=c*c+u*u,p=2*d*u,m=d*d-1,h=p*p-4*f*m;if(h<0)return null;let g=(-p-Math.sqrt(h))/(2*f),_=g*c,v=g*l,ee=d+g*u,te=Math.atan2(_,ee);return n?{th:te}:{U:(te+R)*K,V:z-v*K,th:te}}function ct(e){let t=b.clientWidth,n=b.clientHeight,r=C.wander,i=()=>{for(let e=0;e<12;e++){let i=t*(r.margin[0]+Math.random()*(1-2*r.margin[0])),a=n*(r.margin[1]+Math.random()*(1-2*r.margin[1]));if(Math.hypot(i-X.x,a-X.y)>r.minLeg*t||e===11){X.tx=i,X.ty=a;return}}},a=C.shape,o=e=>e[0]+Math.random()*(e[1]-e[0]);if(!X.init){X.x=t*.72,X.y=n*.3;let e=Math.random()*x;X.hx=Math.cos(e),X.hy=Math.sin(e),X.ph=[Math.random()*x,Math.random()*x],X.w=X.wT=o(a.w),X.wN=o(a.wS),i(),X.init=!0}Math.hypot(X.tx-X.x,X.ty-X.y)<.05*t&&i(),X.t+=e,X.wN-=e,X.wN<=0&&(X.wT=o(a.w),X.wN=o(a.wS)),X.w+=(X.wT-X.w)*(1-Math.exp(-2.5*e));let s=Math.atan2(X.hy,X.hx),c=Math.atan2(X.ty-X.y,X.tx-X.x)-s;c-=x*Math.round(c/x);let l=r.wob*(.6*Math.sin(X.t*1.3+X.ph[0])+.4*Math.sin(X.t*.55+X.ph[1])),u=s+Math.max(-r.turn*e,Math.min(r.turn*e,c))+l*e,d=r.speed*t;X.hx=Math.cos(u),X.hy=Math.sin(u),X.x+=X.hx*d*e,X.y+=X.hy*d*e,(X.x<0||X.x>t||X.y<0||X.y>n)&&(X.x=Math.min(Math.max(X.x,0),t),X.y=Math.min(Math.max(X.y,0),n),i())}function lt(e,t,n,r,i,a){let o=st(t,n);if(!o)return e.last=null,0;let s=2*G,c=e.last||o,l=o.U-c.U,u=o.V-c.V;l-=W*Math.round(l/W),u-=s*Math.round(u/s);let d=ye(c.U,W),f=ye(c.V,s);return r.set(d,f),i.set(d+l,f+u),Ee.uniforms[a].value=Math.max(Math.cos(o.th),.3),e.last=o,1}function ut(e){if(oe)return;let t=b.clientWidth,n=b.clientHeight,r=Ee.uniforms,i=0;if(Y.on&&(T||Y.touch)){let e=b.getBoundingClientRect(),a=Y.cx-e.left,o=Y.cy-e.top;a>-.2*t&&a<1.2*t&&o>-.2*n&&o<1.2*n&&(Y.first&&(Y.last=null),i=lt(Y,a,o,r.a.value,r.b.value,`fx`))}i||(Y.last=null),Y.first=!i,ct(e),r.on.value=i,r.on2.value=X.off?0:lt(X,X.x,X.y,r.a2.value,r.b2.value,`fx2`),r.gW.value=X.w,X.off&&(X.last=null),r.dt.value=e,r.prev.value=N.texture,D.setRenderTarget(P),D.render(De,Oe),D.setRenderTarget(null),[N,P]=[P,N],k.trailMap.value=N.texture}function Z(){if(U(),!F||$)return;let e=performance.now(),t=M.s;k.phi.value=R,k.vAbs.value=z;let n=t*Math.floor((R*K-M.offU)/t);k.grid0.value.set(n,t*Math.floor((z-M.offV-(n+M.nu*t)*G/W)/t)),k.riseK.value=He(),k.bgU.value=B,k.bgK.value=V,D.setRenderTarget(Te),D.render(we,A),D.setRenderTarget(null),D.render(xe,O),Ie.frames++,Ie.ms=performance.now()-e}function dt(){let e=q*J/(S.camD-1);return S.speed[0]*(b.clientWidth/S.refWidth)/(x*e/W)}function ft(e){if(L=0,!(I||H<0)||document.hidden||!F||$){Ae=0;return}if(!T&&E&&B<=0&&H<=0){U(),Ae=0;return}let t=Math.min(.05,Math.max(.001,(e-(Ae||e))/1e3));if(Ae=e,E&&!Me){let e=dt();R=ye(R+e/W*x*t,x),z+=e*S.vslope*t}H>0?(B=Math.min(B+t/(T?w.inS:w.inPhone),1),V=Math.min(V+t/w.outS,1),B>=1&&V>=1&&(H=0)):H<0&&(V=Math.max(V-t/w.outS,0),V<=0&&(B=0,V=1,H=0)),ut(t),Z(),E?L=requestAnimationFrame(ft):Ae=0}function Q(){!L&&(I||H<0)&&!document.hidden&&F&&(L=requestAnimationFrame(ft))}let pt=new IntersectionObserver(e=>{e.some(e=>e.isIntersecting)&&(Xe(),pt.disconnect())},{rootMargin:`100% 0px`});pt.observe(y);{let e=()=>{window.scrollY>=de()*window.innerHeight-1&&(removeEventListener(`scroll`,e),setTimeout(()=>Be(Xe),400))};addEventListener(`scroll`,e,{passive:!0}),e()}E||addEventListener(`scroll`,()=>{I&&F&&Z()},{passive:!0}),new IntersectionObserver(e=>{I=e.some(e=>e.isIntersecting),!I&&E&&(B>0&&F?(H>=0&&(H=-1),Q()):(B=0,V=1,H=0,U())),I&&(ot(),Z(),Q(),T||(F?at():Xe()))}).observe(y),document.addEventListener(`visibilitychange`,()=>{document.hidden||Q()}),window.addEventListener(`resize`,()=>{F&&(ot(),Z())},{passive:!0}),y.addEventListener(`cta:wall`,e=>{E&&(e.detail===2?(F?(B=1,V=1,H=0,U(),I&&Z()):H=1,Q()):e.detail===-2?(B=0,V=1,H=0,U()):(H=e.detail>0?1:-1,Q()))});let $=!1,mt=!1,ht=[`eggMap`,`meaMap`,`wallMap`,`sceneMap`,`carveMap`];function gt(){if(!(!F||$||mt||rt)){$=!0,L&&=(cancelAnimationFrame(L),0),Ae=0;for(let e of ht)k[e].value.dispose();for(let e of[N,P,Te])e.dispose();D.setSize(1,1,!1),B=0,V=1,H=0,U()}}async function _t(){if($&&!mt){mt=!0;for(let e of ht)await Ve(),D.initTexture(k[e].value);await Ve(),$=!1,mt=!1;for(let e of[N,P])D.setRenderTarget(e),D.clear();D.setRenderTarget(null),ot(),I&&Z(),Q(),vt()}}let vt=()=>{if(!be||!F)return;let e=y.getBoundingClientRect().top/window.innerHeight;e>2.2?gt():e<2&&_t()};be&&addEventListener(`scroll`,vt,{passive:!0});let yt={setOffset(e,t){R=ye(e/W*x,x),z=t,Z()},set(e,t){k[e].value&&k[e].value.set?k[e].value.set(...t):k[e].value=t,Z()},draw:Z,pause(e){Me=!!e},get uniforms(){return k},get state(){return{asleep:$,waking:mt,bgU:B,bgK:V,bgDir:H,loaded:F,inView:I,raf:!!L,frames:Ie.frames,ms:Ie.ms,turn:R,vAbs:z,small:je,grid:j,ghost:[X.x,X.y],ghostW:X.w,fine:T,ptr:[Y.cx,Y.cy,Y.on]}},ghost(e){X.off=!e},bgAt(e){B=Math.min(Math.max(e,0),1),V=1,H=0,Z()},spot(e,t,n,r=.05,i=!0){let a=b.getBoundingClientRect();Y.cx=a.left+e,Y.cy=a.top+t,Y.on=!0,Y.touch=!T;for(let e=0,t=Math.max(1,Math.round(n/r));e<t;e++)ut(r);i&&Z()},leave(e,t=.05){Y.on=!1;for(let n=0,r=Math.max(1,Math.round(e/t));n<r;n++)ut(t);Z()}};return window.__ctaWall=yt,yt}export{be as createBalloonWall};