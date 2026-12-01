// Round 9 (fahmi Dec 1 17:30, rec 17.28.45: "remove the wall textture that you create with code and make it just implement it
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
