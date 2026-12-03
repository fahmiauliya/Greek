// (archive/cta-balloon2.html) the trail ON THE COLUMN (U round it x V over a ring of two tile heights), so what came out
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
