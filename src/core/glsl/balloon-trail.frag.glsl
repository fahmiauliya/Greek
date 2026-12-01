// (archive/cta-balloon2.html) the trail ON THE COLUMN (U round it x V over a ring of two tile heights), so what came out
// stays with the stone as the column turns and drifts; one step a frame, two brushes: the cursor (a, b) and the wanderer
// (a2, b2), a slow hidden spot that drifts on its own (fahmi Nov 30 13:20: "random auto hover running to trigger user").
// Only the spot comes out (14:51: "the hovering area more smaller like my reference"): no spreading along the pieces.
// r = seconds left (holdS where a brush is now, less at its soft edge, counting down); g = how far out, following its
// target on a critically damped spring (eases in and out, no jolt): out quick (wUp), back slower (wDown); b = g's speed.
precision highp float;
uniform sampler2D prev;
uniform vec2 ring, a, b, a2, b2;         // the ring (texels); each brush's last point and this one (b unwrapped near a)
uniform float on, on2, rFull, rZero, fx, fx2, dt, holdS, fadeS, wUp, wDown;
varying vec2 vUv;
float brush(vec2 A, vec2 Bp, float f) {
  vec2 d = vUv * ring - A;
  d -= ring * floor(d / ring + 0.5);                                       // (the nearest copy: the ring wraps)
  vec2 S = vec2(f, 1.0), ab = (Bp - A) * S, dq = d * S;                    // (round the column foreshortened toward its sides)
  float t = clamp(dot(dq, ab) / max(dot(ab, ab), 1e-3), 0.0, 1.0);
  return 1.0 - smoothstep(rFull, rZero, length(dq - ab * t));
}
void main() {
  float touch = max(on * brush(a, b, fx), on2 * brush(a2, b2, fx2));
  vec4 p = texture2D(prev, vUv);
  float m = max(touch * holdS, p.r - dt);
  float tgt = smoothstep(0.0, fadeS, m);
  float w = tgt > p.g ? wUp : wDown;
  float y = p.g - tgt, c = p.b + w * y, e = exp(-w * dt);
  gl_FragColor = vec4(max(m, 0.0), tgt + (y + c * dt) * e, (p.b - w * c * dt) * e, 1.0);
}
