    uniform sampler2D heroTex, normalMap;
    uniform vec2 view;
    uniform vec4 fit, core;
    uniform float zoom, burnP, burnTime, reliefK;
    uniform float wallScale, feather;   // scroll9: the wall (stone + burn edge) shrinks around the hole's centre
    varying vec2 vUv;
// @burn7

    // scroll9: the cached stone is already drawn at the wall's scale (zoom); here the burn is drawn in the
    // wall's own coordinates, and outside the shrunk wall the section shows through (a soft edge of
    // `feather` px against the section).
    void main() {
      vec3 hero = texture2D(heroTex, vUv).rgb;
      if (burnP <= 0.0) { gl_FragColor = vec4(hero, 1.0); return; }
      vec2 px = vec2(vUv.x * view.x, (1.0 - vUv.y) * view.y);
      vec2 uv = (px - fit.xy) / fit.zw;
      vec2 tuv = vec2(uv.x, 1.0 - uv.y);
      tuv = 0.5 + (tuv - 0.5) / zoom;
      vec2 muv = core.xy + tuv * core.zw;
      vec2 frag = vUv * view;
      vec2 wfrag = 0.5 * view + (frag - 0.5 * view) / wallScale;   // this pixel in the unscaled wall
      vec3 holeLight;
      vec4 bo = burn7(hero, wfrag, view, burnP, burnTime, holeLight);
      if (holeLight.z > 0.0) {
        vec3 n = normalize(texture2D(normalMap, muv).xyz * 2.0 - 1.0);
        vec3 Lb = normalize(vec3(holeLight.xy * 0.94, 0.34));
        bo.rgb += vec3(1.) * reliefK * holeLight.z * (dot(n, Lb) - Lb.z);   // neutral: the hole lights the relief only
      }
      vec4 o = vec4(clamp(bo.rgb, 0.0, 1.0), bo.a);
      vec2 e = 0.5 * view * wallScale - abs(frag - 0.5 * view);   // px inside the shrunk wall's edge
      float k = clamp(min(e.x, e.y) / max(feather, 1e-3), 0.0, 1.0);
      gl_FragColor = o * k;                                       // premultiplied: outside the wall the section shows
    }
