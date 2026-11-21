    // The contact section's pillar as real 3D (src/sections/cta-pillar3d.js): a dense grid over the story tile, wrapped
    // round the unit cylinder and displaced by the carving's height, cut into pieces along the big cracks (each piece
    // its own copy of the boundary vertices), with broken side walls going down into the column from every piece's
    // edge, and an inner core. Near the moving cursor the pieces part for real: each slides away from the cursor along
    // the column's surface (its own direction, a spring amplitude, a soft falloff round the cursor) and sinks a hair.
    // (Also the depth pass for the cursor light's shadow map: the same positions.)
    attribute vec2 guv;                  // texels on the tile (u round, v down)
    attribute vec2 pc;                   // the centre of the cell that owns this copy: which side of a crack it is on
    attribute float wall;                // 0 the carved face; > 0 down a broken side wall (0..1 of its depth); -1 the core
    attribute vec2 wn;                   // a side wall's outward direction on the tile (texels)
    attribute float seed;                // per wall vertex: its broken face's roughness
    uniform sampler2D auxMap, openMap;   // (openMap B: texels to the nearest big crack / 32)
    uniform vec2 tile;
    uniform float phi, vOff, copyV, rTex, hMin, hMax, depthR;
    uniform float openAmp;               // how far the pieces part (texels, a spring)
    uniform vec2 texC;                   // the cursor on the tile (texels)
    uniform float openR;
    varying vec2 vUv;                    // tile uv (for the maps)
    varying vec3 vW;                     // world position
    varying float vWall;
    varying vec2 vWn;
    varying float vNear;                 // how near the cursor (0..1), for the glow

    float hash(float n) { return fract(sin(n) * 43758.5453); }

    void main() {
      vec2 g = guv;
      // vertices on (or right by) a big crack snap onto its centre line, so the cut follows the crack smoothly, not the
      // grid's stairs (both sides' copies snap to the same line: closed, they still meet exactly)
      vec2 eg = vec2(6.0, 0.0) / tile, guv0 = g / tile;
      float dg = texture2D(openMap, guv0).b * 32.0;
      if (dg < 3.5 && wall > -0.5) {
        vec2 gg = vec2(texture2D(openMap, guv0 + eg.xy).b - texture2D(openMap, guv0 - eg.xy).b, texture2D(openMap, guv0 + eg.yx).b - texture2D(openMap, guv0 - eg.yx).b);
        if (length(gg) > 1e-4) g -= normalize(gg) * dg;
      }
      vec2 d = g - texC; d -= tile * floor(d / tile + 0.5);
      float fall = 1.0 - smoothstep(openR * 0.35, openR, length(d));
      // the crack opens: near the cursor, each side moves away from the big crack (down the gradient of the distance
      // to it, read on its own side), most at the crack, fading over ~40 texels into the stone: an elastic, local parting
      vec2 e = vec2(6.0, 0.0) / tile, cuv = pc / tile;
      float dc = texture2D(openMap, cuv).b * 32.0;
      vec2 grad = vec2(texture2D(openMap, cuv + e.xy).b - texture2D(openMap, cuv - e.xy).b, texture2D(openMap, cuv + e.yx).b - texture2D(openMap, cuv - e.yx).b);
      vec2 off = grad / max(length(grad), 1e-4) * openAmp * fall * (1.0 - smoothstep(4.0, 48.0, dc)) * step(1e-4, length(grad));
      // the broken side walls: jagged, faceted (a few flat facets down the depth, irregular along the edge)
      float jag = 0.0;
      if (wall > 0.0) {
        float f1 = floor(wall * 3.0 + hash(seed) * 0.9);
        jag = ((hash(seed * 1.7 + f1 * 13.1) - 0.5) * 5.0 + (hash(seed * 3.1) - 0.5) * 2.0) * smoothstep(0.0, 0.25, wall);   // (none at the lip: closed, the pieces meet exactly)
      }
      vec2 gp = g + off + wn * jag;
      vec2 uv = gp / tile;
      float h = texture2D(auxMap, g / tile).r;
      float rSurf = 1.0 + (hMin + h * (hMax - hMin)) / rTex;
      float rBase = 1.0 + hMin / rTex;
      float r = wall < -0.5 ? 1.0 - depthR * 0.95                                    // the core
              : wall > 0.0 ? mix(rSurf, rBase - depthR, wall)                       // down the broken wall
              : rSurf;
      r -= length(off) * 0.08 / rTex;                                               // (parting pieces sink a hair)
      float th = (gp.x) / rTex - phi;
      float y = (vOff - (gp.y + copyV)) / rTex;
      vec3 P = vec3(r * sin(th), y, r * cos(th));
      vUv = uv; vW = P; vWall = wall; vWn = wn; vNear = fall;
      gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.0);
    }
