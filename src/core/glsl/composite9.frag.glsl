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
    uniform sampler2D curTex;           // the cursor current (src/core/text-current.js): RG the warp, BA the smear (CSS px)
    uniform vec4 curBox;                // where the field sits on the unscaled wall: x, y (CSS px from the top left), w, h
    uniform float curOn;                // 0: no current, the text is drawn exactly as without it
    uniform vec2 textSize;              // the text canvas's size (device px), for the current's sharp resampling
    uniform float curInk;               // the letters' strength lost per CSS px of smear
    // the intro's tablet and icons turning to the hero's metal under the cursor (src/sections/intro-text.js METAL)
    uniform sampler2D tmMap;            // on the text canvas's pixels: R height (bevelled), G its blur, B 255 tablet / 128 icon
    uniform float tmOn, tmH, tmDepth, tmFH;   // on; height and cut depth (CSS px); the frame's height (frame units)
    uniform float heightMin, heightScale;   // the hero's (the wall's height: frame units)
    uniform sampler2D trail;            // the hero's own trail, torch and levels (hero-core.js, stone.frag.glsl)
    uniform vec4 torch;
    uniform vec3 torchColor;
    uniform float torchFar, stoneGain, metalGain, rough, glint, glintGain, envDark, envLight, envKey, edge, breakup, pewter, hoverOn;
    varying vec2 vUv;
// @burn7

    // the text's reveal, as the intro's (tools/make_reveal_times2.py): a wavy liquid front blooms out from the
    // block's centre (SPREAD 0.5 s to cross it, WARP 0.22 domain-warped big lobes, SMEAR 0.10 radial smears);
    // behind it each pixel rises over RAMP 0.25 s, ease-out cubic: its shadows grow from flat and its ink comes in
    float textArrival(vec2 pt) {
      vec2 d = pt - textFront.xy;
      float s = textFront.w;                                        // CSS px per px of the 3840 frame
      float r = clamp(length(d) / max(textFront.z, 1.0), 0.0, 1.35);
      vec2 f = pt / s;                                               // frame px
      vec2 w = 110.0 * vec2(bgn(f / 440.0 + vec2(12.3, 4.1)), bgn(f / 440.0 + vec2(1.7, 13.9))) * 3.2;
      float liquid = clamp(bgn((f + w) / 300.0 + vec2(5.5, 2.2)) * 3.2, -3.0, 3.0);
      float a = atan(d.y, d.x);
      float polar = (0.83 * cos(3.0 * a + 1.9) + 0.48 * cos(4.0 * a + 4.4) + 0.37 * cos(5.0 * a + 0.7)
                   + 0.40 * cos(6.0 * a + 2.8) + 0.25 * cos(7.0 * a + 5.6)) / 0.80;
      return max(0.5 * (r + 0.22 * liquid * clamp(r * 3.0, 0.0, 1.0) + 0.10 * polar * clamp(r * 2.0, 0.0, 1.0)), 0.0);
    }
    float textRise(vec2 pt) {
      float u = clamp((textReveal - textArrival(pt)) / 0.25, 0.0, 1.0);
      return 1.0 - (1.0 - u) * (1.0 - u) * (1.0 - u);
    }

    // The intro text's reveal, cut into the stone: behind the same liquid front (0.9 x as fast), each letter's edge is
    // first incised as a thin groove (the ink's dilate minus erode, 0.75 CSS px; dark on its upper-left wall, a faint
    // highlight on its lower-right wall, as the wall's top-left key light falls), with a little stone dust falling off
    // it; 0.3 s later the letter's ink and shading rise over 0.3 s and the groove becomes its edge. Ends on the text
    // as drawn (the reveal is then off: textReveal < 0).
    const float RV_SPEED = 0.9;        // the front, as a share of the old bloom's timing
    const float RV_CUT = 0.15;         // s, each pixel's groove comes up over this
    const float RV_WAIT = 0.3;         // s, from the groove to the ink
    const float RV_FILL = 0.3;         // s, the ink and its shading rise, ease-out
    const int RV_MODE = 1;             // the line: 1 = a hollow contour just outside each letter (its inside bare stone);
                                       // 0 = the ink's own boundary band (dilate minus erode, RV_R), for comparison
    const float RV_R = 0.55;           // CSS px, mode 0: the band's half width
    const float RV_IN = 0.35;          // CSS px, mode 1: the contour's gap off the letter's edge
    const float RV_OUT = 0.85;         // CSS px, mode 1: its outer edge (0.5 CSS px = 1 device px wide at DPR 2)
    const vec3 RV_INK = vec3(0.114, 0.106, 0.094);   // #1d1b18, the text's ink
    float revealArrival(vec2 pt) { return RV_SPEED * textArrival(pt); }
    float inkEdge(vec2 tt, vec2 px) {  // 0..1: the ink's boundary band, RV_R either side
      float mx = texture2D(textInk, tt).a, mn = mx;
      for (int i = 0; i < 8; i++) {
        float a = float(i) * 0.7853982;
        float v = texture2D(textInk, tt + vec2(cos(a), sin(a)) * RV_R * px).a;
        mx = max(mx, v); mn = min(mn, v);
      }
      return clamp(mx - mn, 0.0, 1.0);
    }
    float inkRing(vec2 tt, vec2 px) {  // 0..1: dilate(ink, RV_OUT) minus dilate(ink, RV_IN): a contour off the letter
      float di = texture2D(textInk, tt).a, dout = 0.0;
      for (int i = 0; i < 8; i++) {
        vec2 d = vec2(cos(float(i) * 0.7853982), sin(float(i) * 0.7853982)) * px;
        di = max(di, texture2D(textInk, tt + d * RV_IN).a);
        dout = max(dout, texture2D(textInk, tt + d * RV_OUT).a);
      }
      return clamp(max(di, dout) - di, 0.0, 1.0);
    }
    float rvLine(vec2 tt, vec2 px) { return RV_MODE == 1 ? inkRing(tt, px) : inkEdge(tt, px); }
    float rvHash(vec2 c) { return fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5453); }
    // stone dust: specks spawned on 2 CSS px cells along the groove as it is cut (about 1 in 8 of them), falling
    // ~5 px with a little drift and shrinking away within 0.5 s. Returns the coverage at pt (CSS px).
    float revealDust(vec2 pt, vec2 px) {
      float cov = 0.0;
      vec2 c0 = floor((pt - vec2(2.5, 7.0)) / 2.0);
      for (int j = 0; j < 5; j++) for (int i = 0; i < 3; i++) {
        vec2 cell = c0 + vec2(float(i), float(j));
        float h = rvHash(cell);
        if (h > 0.15) continue;
        vec2 s = (cell + vec2(rvHash(cell + 7.1), rvHash(cell + 3.7))) * 2.0;   // the speck's birth place
        vec2 st = (s - textBox.xy) / textBox.zw;
        if (st.x < 0.0 || st.y < 0.0 || st.x > 1.0 || st.y > 1.0) continue;
        if (rvLine(vec2(st.x, 1.0 - st.y), px) < 0.35) continue;                // only on the groove
        float age = textReveal - revealArrival(s) - 0.04;
        if (age <= 0.0 || age >= 0.5) continue;
        float drift = (rvHash(cell + 11.3) - 0.5) * 3.0;                          // px/s sideways
        vec2 at = s + vec2(drift * age, 20.0 * age * age);                       // ~5 px by 0.5 s
        float r0 = 0.4 + 0.2 * rvHash(cell + 5.9);                               // radius 0.3-0.6 px (0.6-1.2 across)
        float r = r0 * (1.0 - age / 0.5);
        float aa = 0.4;                                                          // CSS px, about a device pixel's half
        cov = max(cov, (1.0 - smoothstep(r - aa, r + aa, length(pt - at))) * clamp(1.5 * r / aa, 0.0, 1.0));
      }
      return cov;
    }
    // the text at pt while it is revealed (premultiplied), from the drawn text c and its flat ink
    vec4 revealedText(vec2 tt, vec2 pt, vec4 c) {
      vec2 px = vec2(1.0, 1.0) / textBox.zw;                                     // one CSS px in uv
      float T = revealArrival(pt);
      float uo = clamp((textReveal - T) / RV_CUT, 0.0, 1.0);
      float uf = clamp((textReveal - T - RV_WAIT) / RV_FILL, 0.0, 1.0);
      uf = 1.0 - (1.0 - uf) * (1.0 - uf) * (1.0 - uf);
      vec4 fill = mix(texture2D(textInk, tt), c, uf) * uf;
      if (uo <= 0.0 || uf >= 1.0) return fill;
      vec2 dr = (RV_MODE == 1 ? 0.3 : 0.55) * vec2(1.0, -1.0) * px;              // toward the lower right (tt's y is up)
      float g = rvLine(tt, px), d = rvLine(tt + dr, px) - rvLine(tt - dr, px);
      float k = RV_MODE == 1 ? 1.35 : 1.0;                                       // the thin contour, a touch deeper
      float dark = k * (0.42 * g + 0.30 * max(d, 0.0)) * uo, light = 0.28 * max(-d, 0.0) * uo;
      vec4 groove = vec4(RV_INK * dark + vec3(light), dark + light) * (1.0 - uf) * (1.0 - uf);   // gone before the ink is full: no bold double
      return fill + groove * (1.0 - fill.a);
    }

    // scroll9: the cached stone is already drawn at the wall's scale (zoom); here the burn is drawn in the
    // wall's own coordinates, and outside the shrunk wall the section shows through (a soft edge of
    // `feather` px against the section).
    // the text is part of the wall: laid on the stone in the wall's own coordinates, before the burn, so it
    // zooms and burns with it (at wall scale 1 each pixel reads one texel)
    // the cursor current: the text seen through the water, at uv - D, averaged along the blur (outside the canvas: none)
    // Catmull-Rom in 9 bilinear fetches: a bent letter stays as crisp as it is at rest (bilinear softens 1 px strokes)
    vec4 sharp(sampler2D tex, vec2 uv) {
      vec2 p = uv * textSize - 0.5, f = fract(p), c = (floor(p) + 0.5) / textSize;
      vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f)), w1 = 1.0 + f * f * (-2.5 + 1.5 * f);
      vec2 w2 = f * (0.5 + f * (2.0 - 1.5 * f)), w3 = f * f * (-0.5 + 0.5 * f);
      vec2 w12 = w1 + w2, o12 = w2 / w12 / textSize;
      vec2 t0 = c - 1.0 / textSize, t3 = c + 2.0 / textSize, t12 = c + o12;
      return (texture2D(tex, vec2(t0.x, t0.y)) * w0.x + texture2D(tex, vec2(t12.x, t0.y)) * w12.x + texture2D(tex, vec2(t3.x, t0.y)) * w3.x) * w0.y
           + (texture2D(tex, vec2(t0.x, t12.y)) * w0.x + texture2D(tex, vec2(t12.x, t12.y)) * w12.x + texture2D(tex, vec2(t3.x, t12.y)) * w3.x) * w12.y
           + (texture2D(tex, vec2(t0.x, t3.y)) * w0.x + texture2D(tex, vec2(t12.x, t3.y)) * w12.x + texture2D(tex, vec2(t3.x, t3.y)) * w3.x) * w3.y;
    }
    vec4 warped(sampler2D tex, vec2 tt, vec2 dT, vec2 bT) {
      vec4 s = vec4(0.0);
      for (int i = 0; i < CUR_TAPS; i++) {
        vec2 uv = tt - dT - bT * ((float(i) + 0.5) / float(CUR_TAPS) - 0.5);
        if (uv.x >= 0.0 && uv.y >= 0.0 && uv.x <= 1.0 && uv.y <= 1.0) s += sharp(tex, uv);
      }
      return clamp(s / float(CUR_TAPS), 0.0, 1.0);
    }
    // stone.frag.glsl's metal, for the intro's carved tablet and icons: the same lines, with the shape's normal from its
    // bevelled height (the label and paperclip cut into the tablet), the hero's trail and torch. o: the drawn pixel.
    vec3 tmToLinear(vec3 c) { return pow(c, vec3(2.2)); }
    vec3 tmToDisplay(vec3 c) { return pow(max(c, 0.0), vec3(1.0 / 2.2)); }
    float tmLobe(float ndh, float a) { float a2 = a * a; float d = ndh * ndh * (a2 - 1.0) + 1.0; return a2 / (d * d); }
    float tmCave(vec3 r) {
      float c = mix(envDark, envLight, smoothstep(-0.3, 0.9, r.y));
      c += envKey * pow(max(dot(r, normalize(vec3(-0.55, 0.62, 0.55))), 0.0), 4.0);
      return c;
    }
    vec3 tmTone(vec3 x) {
      vec3 y = x * (1.0 + x / 6.25) / (1.0 + x);
      float l = dot(y, vec3(0.2126, 0.7152, 0.0722));
      return mix(y, vec3(l), smoothstep(0.55, 1.0, l) * 0.6);
    }
    float tmHeight(vec2 uv) {           // 0..1 of tmH: the bevelled shape, the tablet's label cut in
      vec4 m = texture2D(tmMap, uv);
      return m.r - tmDepth / tmH * texture2D(textInk, uv).a * step(0.75, m.b);
    }
    vec3 tmMetal(vec3 o, vec2 tt, vec2 wfrag) {
      if (tmOn <= 0.0 || tt.x < 0.0 || tt.y < 0.0 || tt.x > 1.0 || tt.y > 1.0) return o;
      vec4 mp = texture2D(tmMap, tt);
      float k = step(0.25, mp.b);
      if (k <= 0.0) return o;
      vec2 pt = vec2(wfrag.x, view.y - wfrag.y), fu = (pt - fit.xy) / fit.zw, tuv = vec2(fu.x, 1.0 - fu.y);
      float t = texture2D(trail, tuv).r;
      if (t <= 0.0) return o;                                         // at rest: the pixel as drawn
      float fr = 2.0 / fit.z;                                         // frame units per CSS px
      vec2 tx = 1.0 / textSize, cssPx = textBox.zw / textSize;        // one texel; CSS px per texel
      float h = tmHeight(tt);
      float gx = (tmHeight(tt + vec2(tx.x, 0.0)) - tmHeight(tt - vec2(tx.x, 0.0))) * tmH / (2.0 * cssPx.x);
      float gy = (tmHeight(tt + vec2(0.0, tx.y)) - tmHeight(tt - vec2(0.0, tx.y))) * tmH / (2.0 * cssPx.y);
      vec3 nm = normalize(vec3(-gx, -gy, 1.0)), n = nm;
      vec3 stone = tmToLinear(o);
      float fold = 1.0;
      vec3 P = vec3(tuv.x * 2.0 - 1.0, (tuv.y - 0.5) * tmFH, heightMin + 0.5 * heightScale + h * tmH * fr);
      vec3 V = vec3(0.0, 0.0, 1.0);
      // (from here: stone.frag.glsl's lines)
      vec3 Lv = torch.xyz - P;
      float d = length(Lv.xy);
      vec3 L = normalize(Lv);
      float fall = (torch.z * torch.z) / dot(Lv, Lv) * (1.0 - smoothstep(torchFar * 0.55, torchFar, d)) * torch.w;
      float ndl = max(dot(n, L), 0.0);
      vec3 light = torchColor * fall;
      vec3 stoneLit = stone * (1.0 + stoneGain * light * (0.35 + 0.65 * ndl / max(L.z, 0.35)));
      float ndlm = max(dot(nm, L), 0.0);
      vec3 R = reflect(-V, nm);
      vec3 Hv = normalize(L + V);
      float ndh = max(dot(nm, Hv), 0.0);
      float spec = (tmLobe(ndh, rough) * 0.10 + tmLobe(ndh, glint) * 0.02 * glintGain) * ndlm;
      vec3 silver = vec3(0.90, 0.92, 0.95);
      vec3 metal = silver * (vec3(tmCave(R)) + metalGain * light * (spec + 0.05 * ndlm));
      metal *= mix(0.30, 1.0, fold);
      vec3 m = tmTone(metal);
      float hl = (mp.r - mp.g) * tmH * fr;
      float th = 0.5 - breakup * clamp(hl / 0.003, -1.0, 1.0);
      float a = smoothstep(th - edge, th + edge, t) * k * hoverOn * smoothstep(0.0, 0.05, t);   // (eased in from 0: rest stays exact)
      vec3 pew = vec3(dot(stoneLit, vec3(0.2126, 0.7152, 0.0722)) * pewter) * vec3(0.96, 0.98, 1.02);
      vec3 res = tmToDisplay(mix(mix(stoneLit, pew, smoothstep(0.0, 0.5, a)), m, smoothstep(0.35, 1.0, a)));
      // the tablet's label stays black ink over the silver (fahmi: legible while the hover plays); none at rest (a 0)
      float ink = texture2D(textInk, tt).a * step(0.75, mp.b) * smoothstep(0.0, 0.35, a);
      return mix(res, vec3(0.114, 0.106, 0.094), ink);
    }
    vec3 withText(vec3 wall, vec2 wfrag) {
      if (textOn <= 0.0) return wall;
      vec2 t = (vec2(wfrag.x, view.y - wfrag.y) - textBox.xy) / textBox.zw;
      vec4 c;
      if (curOn > 0.0) {                                             // the current: the text bent and blurred by the water
        vec2 pt = vec2(wfrag.x, view.y - wfrag.y), f = (pt - curBox.xy) / curBox.zw;
        if (f.x < 0.0 || f.y < 0.0 || f.x > 1.0 || f.y > 1.0) return wall;
        vec4 m = texture2D(curTex, vec2(f.x, 1.0 - f.y));
        vec2 tt = vec2(t.x, 1.0 - t.y), dT = vec2(m.x, -m.y) / textBox.zw, bT = vec2(m.z, -m.w) / textBox.zw;
        float w = clamp(max(length(m.xy), length(m.zw)) / 0.75, 0.0, 1.0);   // under 0.75 px it eases into the exact texels
        c = mix(texture2D(textTex, tt), warped(textTex, tt, dT, bT), w);
        if (textReveal >= 0.0) {
          float u = textRise(pt);
          c = mix(mix(texture2D(textInk, tt), warped(textInk, tt, dT, bT), w), c, u) * u;
        }
        c *= 1.0 - clamp(curInk * length(m.zw), 0.0, 1.0);              // the smeared letters (and their shading) lighter
      } else {
      if (t.x < 0.0 || t.y < 0.0 || t.x > 1.0 || t.y > 1.0) return wall;
      vec2 tt = vec2(t.x, 1.0 - t.y);
      c = texture2D(textTex, tt);
      if (textReveal >= 0.0) {                                       // revealing: cut, dust, then the ink
        vec2 pt = vec2(wfrag.x, view.y - wfrag.y);
        c = revealedText(tt, pt, c) * textOn;
        vec3 o = wall * (1.0 - c.a) + c.rgb;
        return mix(o, vec3(0.70, 0.69, 0.67), revealDust(pt, vec2(1.0) / textBox.zw));   // pale chalky stone dust
      }
      }
      c *= textOn;
      return tmMetal(wall * (1.0 - c.a) + c.rgb, vec2(t.x, 1.0 - t.y), wfrag);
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
