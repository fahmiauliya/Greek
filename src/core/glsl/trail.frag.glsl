
    uniform sampler2D prev;
    uniform vec4 pts[MAXP];
    uniform int count;
    uniform float rFull, rZero, riseK, fallStep;
    varying vec2 vUv;
    float brush(float d, float s) { return 1.0 - smoothstep(rFull * s, max(rZero * s, 1e-4), d); }
    void main() {
      vec2 q = vec2(vUv.x * 2.0, (1.0 - vUv.y) * FH);
      float target = 0.0;
      if (count == 1) target = pts[0].z * brush(length(q - pts[0].xy), pts[0].w);
      for (int i = 0; i != MAXP - 1; i++) {
        if (i + 1 >= count) break;
        vec4 a = pts[i];
        vec4 b = pts[i + 1];
        vec2 ab = b.xy - a.xy;
        float h = clamp(dot(q - a.xy, ab) / max(dot(ab, ab), 1e-8), 0.0, 1.0);
        float d = length(q - a.xy - ab * h);
        target = max(target, mix(a.z, b.z, h) * brush(d, mix(a.w, b.w, h)));
      }
      float v = texture2D(prev, vUv).r;
      v = target > v ? v + (target - v) * riseK : max(target, v - fallStep * (0.35 + 0.65 * v));   // eased fall
      gl_FragColor = vec4(v, 0.0, 0.0, 1.0);
    }
  