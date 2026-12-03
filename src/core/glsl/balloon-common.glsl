// Round 6 (fahmi Dec 1 15:29): the carving's broken corners come from the stone bake (carveMap A, tmp/cta-balloon-3011/bake6).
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
