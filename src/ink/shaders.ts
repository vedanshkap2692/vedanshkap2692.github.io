// Everything on this site is drawn in three inks: paper, black, one spot colour.
// Meshes write tone / spot / id + normals into a buffer; the print shader below
// turns that into outlines, halftone and flat colour, and ray-traces the black
// hole through it, so real geometry gets lensed by real(ish) relativity.

export const inkVert = /* glsl */ `
uniform vec3 uHole; uniform float uRs; uniform float uTide; uniform float uSnap;
uniform float uTone, uSpot, uId;
#ifdef USE_INSTANCING
in vec3 aInk;
#endif
out vec3 vN; out float vTone, vSpot, vId;
void main() {
  vec4 p = vec4(position, 1.); vec3 n = normal;
  vTone = uTone; vSpot = uSpot; vId = uId;
  #ifdef USE_INSTANCING
    p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
    vTone = aInk.x; vSpot = aInk.y; vId = fract(float(gl_InstanceID) * .6180339 + aInk.z);
  #endif
  vec4 w = modelMatrix * p;
  // tidal force: the near side falls faster than the far side
  if (uTide > 0. && uRs > .001) {
    vec3 d = w.xyz - uHole; float r = length(d);
    float pull = uTide * uRs * uRs * uRs / (r * r + .3 * uRs * uRs);
    w.xyz = uHole + d * max(r - pull, r * .12) / r;
  }
  // quantization, applied to actual vertices
  if (uSnap > 0.) w.xyz = floor(w.xyz / uSnap + .5) * uSnap;
  vN = normalize(mat3(modelMatrix) * n);
  gl_Position = projectionMatrix * viewMatrix * w;
}`

export const inkFrag = /* glsl */ `
precision highp float;
in vec3 vN; in float vTone, vSpot, vId; uniform float uPlain;
layout(location = 0) out vec4 oInk; layout(location = 1) out vec4 oNormal;
void main() {
  vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
  float l = max(dot(n, normalize(vec3(-.55, .75, .6))), 0.);
  float t = uPlain > 0. ? vTone : vTone * (.34 + .9 * l);
  oInk = vec4(clamp(t, 0., 1.), vSpot, vId, uPlain > 0. ? .75 : 1.);
  oNormal = vec4(n * .5 + .5, 1.);
}`

export const printVert = /* glsl */ `
out vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`

export const printFrag = /* glsl */ `
precision highp float;
in vec2 vUv; out vec4 oColor;
uniform sampler2D tInk, tNormal, tDepth;
uniform vec2 uRes; uniform float uDpr, uTime, uNear, uFar;
uniform mat4 uInvProj, uCamWorld, uViewProj; uniform vec3 uCam;
uniform vec3 uHole; uniform float uRs; uniform vec3 uDiskN; uniform float uDisk;
uniform vec3 uSpotCol; uniform float uInvert, uSpeed, uEat, uIris, uPix, uLevels, uGrid, uSky;
uniform vec2 uFocus; uniform float uLens;

float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec3 h3(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
float zAt(vec2 uv) { float d = texture(tDepth, uv).r * 2. - 1.; return 2. * uNear * uFar / (uFar + uNear - d * (uFar - uNear)); }

// one mesh sample: x tone, y spot, z line, w coverage. zOut: nearest depth touched
vec4 meshAt(vec2 uv, float zMin, float zMax, out float zOut) {
  zOut = 1e5;
  if (uv.x < 0. || uv.y < 0. || uv.x > 1. || uv.y > 1.) return vec4(1., 0., 0., 0.);
  vec2 px = uDpr / uRes;
  vec4 c = texture(tInk, uv); float z = c.a > .5 ? zAt(uv) : 1e5;
  if (z < zMin || z > zMax) { c = vec4(1., 0., 0., 0.); z = 1e5; }
  vec3 n = texture(tNormal, uv).xyz; float line = 0., halo = 0.; zOut = z; bool dark = c.a > .5 && c.r < .16;
  for (int i = 0; i < 8; i++) {
    float a = float(i) * .785398; vec2 o = vec2(cos(a), sin(a)) * px;
    vec2 q = uv + o * 2.1; vec4 s = texture(tInk, q); float zs = s.a > .5 ? zAt(q) : 1e5;
    if (zs < zMin || zs > zMax) { s.a = 0.; zs = 1e5; }
    // silhouettes get the fat nib
    if (abs(s.a - c.a) > .5) { if (c.a < .5 && s.r < .16) halo = 1.; else if (!dark) line = 1.; }
    else if (c.a > .9 && s.a > .9) {
      if (abs(s.b - c.b) > .004 || abs(zs - z) > .035 * z) line = 1.;
      if (i % 2 == 0) { vec2 q2 = uv + o * .9; if (texture(tInk, q2).a > .9 && dot(texture(tNormal, q2).xyz * 2. - 1., n * 2. - 1.) < .72) line = max(line, .95); }
    }
    zOut = min(zOut, zs);
  }
  // solid black things get white creases and a white halo, like inked lettering
  if (dark && line > .5) { line = 0.; c.r = 1.; }
  if (halo > .5 && line < .5) { line = 0.; c = vec4(1., 0., 0., 1.); return c.xyzw * vec4(1., 0., 0., 1.); }
  float sp = texture(tInk, uv + vec2(1.6, -1.6) * px).g; // plate slightly out of register
  return vec4(c.r, c.a > .5 && !dark ? sp : 0., line, c.a);
}

// halftone: 0 = solid ink, 1 = bare paper
float dots(float tone, vec2 f) {
  if (uLevels > 0.) tone = floor(tone * uLevels + .5) / uLevels;
  if (tone > .8) return 0.;
  if (tone < .16) return 1.;
  mat2 m = mat2(.7071, -.7071, .7071, .7071); vec2 q = m * f * (6.2831853 / (5.2 * uDpr));
  float g = (cos(q.x) + cos(q.y)) * .25 + .5;
  float w = .16 / uDpr + .05;
  return smoothstep(-w, w, g - (tone * 1.05 + .02));
}

void main() {
  vec2 uv = vUv;
  if (uPix > 1.) uv = (floor(uv * uRes / uPix) + .5) * uPix / uRes;
  vec2 frag = uv * uRes;
  vec4 v = uInvProj * vec4(uv * 2. - 1., 1., 1.);
  vec3 rd = normalize(mat3(uCamWorld) * (v.xyz / v.w));
  vec3 fwd = -uCamWorld[2].xyz;
  float zHole = dot(uHole - uCam, fwd);

  float ink = 0., spot = 0.; bool done = false; float zo;
  bool hasHole = uRs > .002;
  vec4 m = meshAt(uv, 0., hasHole ? zHole : 1e4, zo);
  if (m.w > .5 || m.z > .5) { ink = max(m.z, dots(m.x, frag)); spot = m.y; done = true; }

  vec3 dir = rd; bool eaten = false;
  if (!done && hasHole) {
    vec3 x = (uCam - uHole) / uRs, vel = rd;
    float tca = -dot(x, vel); vec3 hv = cross(x, vel); float b2 = dot(hv, hv), b = sqrt(b2);
    const float R = 15.;
    if (b < R && (tca > 0. || dot(x, x) < R * R)) {
      if (dot(x, x) > R * R) x += vel * (tca - sqrt(R * R - b2));
      vec3 e1 = normalize(cross(uDiskN, vec3(.13, .3, 1.))), e2 = cross(uDiskN, e1);
      float s0 = dot(x, uDiskN);
      for (int i = 0; i < 110; i++) {
        float r2 = dot(x, x), r = sqrt(r2);
        if (r < 1.02) { eaten = true; break; }
        if (r > R + .2 && dot(x, vel) > 0.) break;
        float dt = clamp(.13 * r, .06, 1.1);
        vel += -1.5 * b2 * x / (r2 * r2 * r) * dt;       // Schwarzschild null geodesic
        vec3 xn = x + vel * dt; float s1 = dot(xn, uDiskN);
        if (s0 * s1 < 0. && uDisk > 0.) {
          vec3 q = mix(x, xn, s0 / (s0 - s1)); float qr = length(q);
          float edge = 2.55 + uDisk * 4.4;
          if (qr > 2.5 && qr < edge + .7) {
            float a = atan(dot(q, e2), dot(q, e1));
            float ring = floor(qr * 3.6), sp = 5.2 / pow(qr, 1.5), aa = a - uTime * sp + h1(ring) * 6.283;
            float k = 1. + floor(h1(ring + 7.) * 3.);
            float arc = sin(aa * k) * .6 + sin(aa * (k + 2.) + ring) * .4;
            float raggedEnd = edge - .5 + .7 * arc;
            if (qr < raggedEnd) {
              vec3 tang = normalize(cross(uDiskN, q));
              float dop = dot(tang, -vel);                 // > 0: coming at you
              float f = abs(fract(qr * 3.6) - .5);
              float wid = .10 + .26 * smoothstep(-.1, .9, arc) - .16 * dop;
              float line = smoothstep(.5 - wid - .07, .5 - wid + .02, f);
              float shade = dots(.62 + .45 * dop + .16 * arc, frag);
              ink = max(line, shade * step(dop, .2)); spot = 1.; done = true;
              float rim = min(abs(qr - 2.5), abs(raggedEnd - qr)); if (rim < .06) ink = 1.;
              break;
            }
          }
        }
        x = xn; s0 = s1;
      }
      dir = normalize(mix(rd, normalize(vel), smoothstep(R, R * .55, b)));
      if (eaten && !done) { ink = 1.; done = true; }
    }
  }

  if (!done) {
    // what's behind: meshes, seen along the bent ray
    if (hasHole) {
      vec4 pr = uViewProj * vec4(uCam + normalize(mix(rd, dir, uLens)) * zHole * 2., 1.);
      if (pr.w > 0.) { vec4 g = meshAt(pr.xy / pr.w * .5 + .5, zHole, 1e4, zo);
        if (g.w > .5 || g.z > .5) { ink = max(g.z, dots(g.x, frag)); spot = g.y; done = true; } }
    }
    if (!done) {
      // spacetime, as graph paper
      if (uGrid > 0. && dir.y < -.015) {
        float t = (-3.4 - uCam.y) / dir.y; vec2 g = (uCam + dir * t).xz; float far = t * .0019 * uDpr / uDpr;
        vec2 l = abs(fract(g / 1.7) - .5) * 1.7; float w = .012 + far;
        float gl = 1. - smoothstep(w * .5, w * 1.3, min(.85 - l.x, .85 - l.y));
        ink = max(ink, gl * uGrid * smoothstep(48., 8., t));
      }
      // stars, printed black on white
      if (uSky > 0.) {
        vec3 s = dir * 26., c = floor(s), o = h3(c); float d = length(fract(s) - .2 - o * .6);
        ink = max(ink, step(.82, o.x) * (1. - smoothstep(.03, .07, d / (.4 + o.y))) * uSky);
      }
    }
  }

  // speed lines
  vec2 asp = vec2(uRes.x / uRes.y, 1.), fp = (uv - uFocus) * asp; float ang = atan(fp.y, fp.x) / 6.2831853 + .5, rad = length(fp);
  if (uSpeed > .01) {
    float N = 150., id = floor(ang * N), tick = floor(uTime * 14.), hh = h1(id + tick * 3.7);
    float start = mix(1.5, .28, uSpeed) + h1(id * 1.7 + tick) * .5;
    float w = (rad - start) * (.25 + hh) * step(.35, hh);
    float l = step(abs(fract(ang * N) - .5), w * .75);
    ink = max(ink, l);
  }
  float jag = (h1(floor(ang * 46.)) - .5) * .16 * abs(fract(ang * 46.) - .5) * 4.;
  if (uEat > 0. && rad < uEat * (1. + jag)) { ink = 1.; spot = 0.; }
  if (uIris < 3. && rad > uIris * (1. + jag)) { ink = 1.; spot = 0.; }

  vec3 paper = vec3(1.), black = vec3(.035, .035, .05);
  vec3 col = mix(mix(paper, uSpotCol, spot), black, clamp(ink, 0., 1.));
  if (uInvert > .5) col = mix(mix(black, uSpotCol, 1. - spot), paper, clamp(ink, 0., 1.));
  oColor = vec4(pow(col, vec3(1.)), 1.);
}`
