# About story WIP (24 Nov, paused for fahmi's Figma design)
- about.story.js: src/pages/about.js with the story (pinned .a-about 170vh, .a-pin sticky, dust clouds, letter-carve
  .a-story text, arrival dust -> rise -> zoom -> carve, scroll pull-back/sink, Experience 14% darkening).
- pages/about.html needed: `<div class="a-pin">` wrapping the specks, bar, h1 and .a-plaque, with
  `<div class="a-dust"><i></i>x6</div>` first and `<div class="a-story" aria-hidden="true"></div>` last inside it.
- relief-mesh.js needed: createPlaqueMesh options `host` (canvas absolute inset 0 inside host) and `onTilt`; in size():
  canvas = host rect, upp = 2 / el.width, view.D from host height, view.x0/y0 = el centre offset from host centre;
  place(): z = 1 + (Z - 1) e, cam xy = t - (t - x0)(1 - e) / z, cam z = D / z, lookAt straight; api zoom(e, Z, fx, fy);
  tilt x (1 - 0.6 e); shadow filter on the canvas when hosted.
- public/about/plaquen-*.webp at OUT_W=3706 (full bake res) for the close-up.
