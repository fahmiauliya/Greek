    // A broken piece of one of the pillar's planned fracture sites (modelled and cut in Blender: tools/mural3d/
    // fracture_site.py, public/cta-wall/sites/*.glb). Its vertices are in tile texels of the site (x = u, y = -v, z =
    // height out of the wall); its planned motion (pieceM: straight out of its socket, then a small drift and turn) is
    // applied there, then it is bent onto the column with the pillar's own mapping, so at rest it fits exactly.
    uniform mat4 pieceM;
    uniform vec2 siteO;                  // the site's top-left on the tile (texels)
    uniform vec2 tile;
    uniform float phi, vOff, copyV, rTex;
    uniform vec2 texC;
    uniform float openR;
    varying vec2 vUv;
    varying vec3 vW;
    varying float vWall;
    varying vec2 vWn;
    varying float vNear;
    varying vec3 vNg;                    // the geometric normal (world): the break faces' own shape
    varying vec3 vP0;                    // the vertex where it was made (site texels): grain that stays with the stone

    void main() {
      vec3 p = (pieceM * vec4(position, 1.0)).xyz;
      vec3 n = normalize(mat3(pieceM) * normal);
      float u = siteO.x + p.x, v = siteO.y - p.y;
      float th = u / rTex - phi;
      float r = 1.0 + p.z / rTex;
      float y = (vOff - (v + copyV)) / rTex;
      vec3 P = vec3(r * sin(th), y, r * cos(th));
      vec3 T = vec3(cos(th), 0.0, -sin(th)), B = vec3(0.0, 1.0, 0.0), N = vec3(sin(th), 0.0, cos(th));
      vNg = normalize(T * n.x + B * n.y + N * n.z);
      vec2 d = vec2(u, v) - texC; d -= tile * floor(d / tile + 0.5);
      vNear = 1.0 - smoothstep(openR * 0.35, openR, length(d));
      vUv = vec2(siteO.x + position.x, siteO.y - position.y) / tile;   // (the maps stay with the piece)
      vW = P; vWall = 0.0; vWn = vec2(0.0); vP0 = position;
      gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.0);
    }
