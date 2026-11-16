    uniform sampler2D heroTex, normalMap;
    uniform vec2 view;
    uniform vec4 fit, core;
    uniform float zoom, burnP, burnTime, reliefK;
    uniform float wallScale, feather, edgeScale;   // scroll9: the wall (stone + burn edge) shrinks around the hole's centre
    uniform sampler2D textTex;          // the intro text (src/sections/intro-text.js), premultiplied, device px
    uniform vec4 textBox;               // where it sits on the unscaled wall: x, y (CSS px from the top left), w, h
    uniform float textOn;
    uniform sampler2D textInk;          // the same text without shadows (flat on the wall)
    uniform float textReveal;           // s since the text's reveal began; < 0: done (the text as drawn)
    uniform vec4 textFront;             // the reveal's centre (CSS px, from the top left), its reach R (CSS px), the frame's px scale
    varying vec2 vUv;
// @burn7

    // the text's reveal, as the intro's (tools/make_reveal_times2.py): a wavy liquid front blooms out from the
    // block's centre (SPREAD 0.5 s to cross it, WARP 0.22 domain-warped big lobes, SMEAR 0.10 radial smears);
    // behind it each pixel rises over RAMP 0.25 s, ease-out cubic: its shadows grow from flat and its ink comes in
    float textRise(vec2 pt) {
      vec2 d = pt - textFront.xy;
      float s = textFront.w;                                        // CSS px per px of the 3840 frame
      float r = clamp(length(d) / max(textFront.z, 1.0), 0.0, 1.35);
      vec2 f = pt / s;                                               // frame px
      vec2 w = 110.0 * vec2(bgn(f / 440.0 + vec2(12.3, 4.1)), bgn(f / 440.0 + vec2(1.7, 13.9))) * 3.2;
      float liquid = clamp(bgn((f + w) / 300.0 + vec2(5.5, 2.2)) * 3.2, -3.0, 3.0);
      float a = atan(d.y, d.x);
      float polar = (0.83 * cos(3.0 * a + 1.9) + 0.48 * cos(4.0 * a + 4.4) + 0.37 * cos(5.0 * a + 0.7)
                   + 0.40 * cos(6.0 * a + 2.8) + 0.25 * cos(7.0 * a + 5.6)) / 0.80;
      float T = max(0.5 * (r + 0.22 * liquid * clamp(r * 3.0, 0.0, 1.0) + 0.10 * polar * clamp(r * 2.0, 0.0, 1.0)), 0.0);
      float u = clamp((textReveal - T) / 0.25, 0.0, 1.0);
      return 1.0 - (1.0 - u) * (1.0 - u) * (1.0 - u);
    }

    // scroll9: the cached stone is already drawn at the wall's scale (zoom); here the burn is drawn in the
    // wall's own coordinates, and outside the shrunk wall the section shows through (a soft edge of
    // `feather` px against the section).
    // the text is part of the wall: laid on the stone in the wall's own coordinates, before the burn, so it
    // zooms and burns with it (at wall scale 1 each pixel reads one texel)
    vec3 withText(vec3 wall, vec2 wfrag) {
      if (textOn <= 0.0) return wall;
      vec2 t = (vec2(wfrag.x, view.y - wfrag.y) - textBox.xy) / textBox.zw;
      if (t.x < 0.0 || t.y < 0.0 || t.x > 1.0 || t.y > 1.0) return wall;
      vec2 tt = vec2(t.x, 1.0 - t.y);
      vec4 c = texture2D(textTex, tt);
      if (textReveal >= 0.0) {                                       // revealing: flat ink -> as drawn, behind the front
        float u = textRise(vec2(wfrag.x, view.y - wfrag.y));
        c = mix(texture2D(textInk, tt), c, u) * u;
      }
      c *= textOn;
      return wall * (1.0 - c.a) + c.rgb;
    }
    void main() {
      vec2 frag = vUv * view;
      vec2 wfrag = 0.5 * view + (frag - 0.5 * view) / wallScale;   // this pixel in the unscaled wall
      vec3 hero = withText(texture2D(heroTex, vUv).rgb, wfrag);
      if (burnP <= 0.0) { gl_FragColor = vec4(hero, 1.0); return; }
      vec2 px = vec2(vUv.x * view.x, (1.0 - vUv.y) * view.y);
      vec2 uv = (px - fit.xy) / fit.zw;
      vec2 tuv = vec2(uv.x, 1.0 - uv.y);
      tuv = 0.5 + (tuv - 0.5) / zoom;
      vec2 muv = core.xy + tuv * core.zw;
      vec3 holeLight;
      vec4 bo = burn7(hero, wfrag, view, burnP, burnTime, holeLight);
      if (holeLight.z > 0.0) {
        vec3 n = normalize(texture2D(normalMap, muv).xyz * 2.0 - 1.0);
        vec3 Lb = normalize(vec3(holeLight.xy * 0.94, 0.34));
        bo.rgb += vec3(1.) * reliefK * holeLight.z * (dot(n, Lb) - Lb.z);   // neutral: the hole lights the relief only
      }
      vec4 o = vec4(clamp(bo.rgb, 0.0, 1.0), bo.a);
      vec2 e = 0.5 * view * edgeScale - abs(frag - 0.5 * view);   // px inside the cut edge (edgeScale = wallScale: the shrunk
                                                                 // wall's own edge; 1: no cut, the zoomed stone fills the window)
      float k = clamp(min(e.x, e.y) / max(feather, 1e-3), 0.0, 1.0);
      gl_FragColor = o * k;                                       // premultiplied: outside the wall the section shows
    }
