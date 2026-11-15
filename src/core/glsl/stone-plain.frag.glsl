    // The stone with the hover off (hoverOn = 0, during the burn): stone.frag.glsl's own result there, with only
    // the work that reaches the screen. With hoverOn = 0 its metal mix is 0 and stoneGain is 0, so it writes
    // toDisplay(toLinear(plaster)); the same lines are kept here (the same uv steps, the same plaster sample).
    uniform sampler2D plaster;
    uniform vec2 view;
    uniform vec4 fit, core;
    uniform float zoom;

    varying vec2 vUv;

    vec3 toLinear(vec3 c) { return pow(c, vec3(2.2)); }
    vec3 toDisplay(vec3 c) { return pow(max(c, 0.0), vec3(1.0 / 2.2)); }

    void main() {
      vec2 px = vec2(vUv.x * view.x, (1.0 - vUv.y) * view.y);
      vec2 uv = (px - fit.xy) / fit.zw;
      vec2 tuv = vec2(uv.x, 1.0 - uv.y);
      tuv = 0.5 + (tuv - 0.5) / zoom;                 // zoom < 1 shows the rendered margin around the frame
      vec2 muv = core.xy + tuv * core.zw;            // where the frame sits in the v7 maps
      vec3 stone = toLinear(texture2D(plaster, muv).rgb);
      gl_FragColor = vec4(toDisplay(stone), 1.0);
    }
