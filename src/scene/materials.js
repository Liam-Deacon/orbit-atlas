// On-screen shaders. Every lit body uses one point of light (its star), so the
// day side is always the side that faces the star.

import * as THREE from 'three';
import { NOISE, OUTPUT } from './glsl.js';
import { solidTexture } from './surfaces.js';

const BODY_VERTEX = /* glsl */ `
varying vec2 vUv;
varying vec3 vNormalW;
varying vec3 vEastW;
varying vec3 vPosW;
void main() {
  vUv = uv;
  vNormalW = normalize((vec4(normalMatrix * normal, 0.0) * viewMatrix).xyz);
  vEastW = mat3(modelMatrix) * vec3(normal.z, 0.0, -normal.x);
  vec4 world = modelMatrix * vec4(position, 1.0);
  vPosW = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}`;

const PLANET_FRAGMENT = /* glsl */ `
uniform sampler2D map;
uniform vec2 texel;
uniform vec3 lightPos;
uniform vec3 lightColor;
uniform vec3 ambient;
uniform float bump;
uniform float wrap;
uniform vec3 rimColor;
uniform float rimStrength;
uniform float glow;
uniform float smear;
uniform float opacity;
#ifdef EARTH
uniform sampler2D skyMap;
uniform float skyShift;
#endif
#ifdef RING
uniform vec3 ringCenter;
uniform vec3 ringNormal;
uniform vec2 ringSpan;
#endif
#ifdef MORPH
uniform sampler2D mapB;
uniform float morph;
#endif
varying vec2 vUv;
varying vec3 vNormalW;
varying vec3 vEastW;
varying vec3 vPosW;

vec4 readMap(vec2 uv) {
  vec4 t = texture2D(map, uv);
  #ifdef MORPH
  t = mix(t, texture2D(mapB, uv), morph);
  #endif
  return t;
}
// A long exposure: averages the strip of longitude that spins past.
vec4 sweep(sampler2D tex, vec2 uv) {
  if (smear <= 0.0) return texture2D(tex, uv);
  vec4 total = vec4(0.0);
  for (int i = 0; i < 16; i++) total += texture2D(tex, uv + vec2(((float(i) + 0.5) / 16.0 - 0.5) * smear, 0.0), 2.0);
  return total / 16.0;
}

void main() {
  vec3 smoothN = normalize(vNormalW);
  vec3 east = normalize(vEastW + vec3(1e-5, 0.0, 0.0));
  vec3 north = normalize(cross(smoothN, east));
  vec3 L = normalize(lightPos - vPosW);
  vec3 V = normalize(cameraPosition - vPosW);

  vec4 surface = smear > 0.0 ? sweep(map, vUv) : readMap(vUv);
  vec3 color = pow(surface.rgb, vec3(2.2));

  vec2 e = texel * 1.5;
  float squeeze = max(sin(vUv.y * 3.14159265), 0.12);
  float slopeE = (readMap(vUv + vec2(e.x, 0.0)).a - readMap(vUv - vec2(e.x, 0.0)).a) / (2.0 * e.x * 6.2831853 * squeeze);
  float slopeN = (readMap(vUv + vec2(0.0, e.y)).a - readMap(vUv - vec2(0.0, e.y)).a) / (2.0 * e.y * 3.14159265);
  float relief = bump * clamp(1.0 - smear * 5.0, 0.0, 1.0);
  vec3 N = normalize(smoothN - relief * (east * slopeE + north * slopeN));

  float facing = dot(N, L);
  float day = pow(clamp((facing + wrap) / (1.0 + wrap), 0.0, 1.0), 1.25);

  #ifdef RING
  float toPlane = dot(ringCenter - vPosW, ringNormal) / dot(L, ringNormal);
  if (toPlane > 0.0) {
    float r = length(vPosW + L * toPlane - ringCenter);
    float across = (r - ringSpan.x) / (ringSpan.y - ringSpan.x);
    float inRing = smoothstep(0.1, 0.3, across) * (1.0 - smoothstep(0.94, 1.0, across));
    inRing *= 1.0 - 0.8 * (1.0 - smoothstep(0.02, 0.05, abs(across - 0.66)));
    day *= 1.0 - inRing * 0.6;
  }
  #endif

  vec3 lit;
  #ifdef EARTH
  vec2 skyUv = vec2(vUv.x + skyShift, vUv.y);
  float cloud = sweep(skyMap, skyUv).r;
  float shade = sweep(skyMap, skyUv + vec2(0.003, 0.002)).r;
  float town = sweep(skyMap, vUv).g;
  float ocean = 1.0 - smoothstep(0.03, 0.14, surface.a);
  float glint = pow(max(dot(smoothN, normalize(L + V)), 0.0), 60.0) * ocean;
  float cloudDay = pow(clamp((dot(smoothN, L) + wrap) / (1.0 + wrap), 0.0, 1.0), 1.1);
  lit = color * (1.0 - shade * 0.35) * (lightColor * day + ambient) + lightColor * glint * 0.55;
  lit = mix(lit, vec3(0.95, 0.98, 1.0) * (lightColor * cloudDay * 0.92 + ambient * 1.3), cloud * 0.9);
  float night = 1.0 - smoothstep(-0.2, 0.08, dot(smoothN, L));
  lit += vec3(1.0, 0.62, 0.26) * town * night * (1.0 - cloud * 0.8) * 1.5;
  #else
  lit = color * (lightColor * day + ambient);
  #endif

  lit += color * glow * smoothstep(0.35, 0.75, surface.r) * 1.8;

  float edge = pow(1.0 - max(dot(smoothN, V), 0.0), 3.0);
  lit += rimColor * rimStrength * edge * (0.06 + 0.94 * smoothstep(-0.35, 0.5, dot(smoothN, L)));

  gl_FragColor = vec4(lit, opacity);
  ${OUTPUT}
}`;

/**
 * options: color, light ({ value: Vector3 }), bump, rim, rimStrength, ambient,
 * earth, ring ({ center, normal, inner, outer }), morph
 */
export function planetMaterial(options) {
  const defines = {};
  const uniforms = {
    map: { value: solidTexture(options.color, options.earth ? 0 : 128) },
    texel: { value: new THREE.Vector2(1, 1) },
    lightPos: options.light,
    lightColor: { value: new THREE.Color(1.65, 1.58, 1.48) },
    ambient: { value: new THREE.Color(...(options.ambient ?? [0.045, 0.06, 0.1])) },
    bump: { value: options.bump ?? 0 },
    wrap: { value: options.wrap ?? 0.16 },
    rimColor: { value: new THREE.Color(options.rim ?? '#ffffff') },
    rimStrength: { value: options.rimStrength ?? 0 },
    glow: { value: 0 },
    smear: { value: 0 },
    opacity: { value: 1 },
  };
  if (options.earth) {
    defines.EARTH = 1;
    uniforms.skyMap = { value: solidTexture('#000000') };
    uniforms.skyShift = { value: 0 };
  }
  if (options.ring) {
    defines.RING = 1;
    uniforms.ringCenter = { value: options.ring.center };
    uniforms.ringNormal = { value: options.ring.normal };
    uniforms.ringSpan = { value: new THREE.Vector2(options.ring.inner, options.ring.outer) };
  }
  if (options.morph) {
    defines.MORPH = 1;
    uniforms.mapB = { value: solidTexture(options.color) };
    uniforms.morph = { value: 0 };
  }
  return new THREE.ShaderMaterial({ defines, uniforms, vertexShader: BODY_VERTEX, fragmentShader: PLANET_FRAGMENT });
}

/** Connects a finished surface to a planet material. */
export function applySurface(material, texture) {
  material.uniforms.map.value = texture;
  material.uniforms.texel.value.set(1 / texture.image.width, 1 / texture.image.height);
}

/** Soft air around a world, brightest just above the edge of the globe. */
export function atmosphereMaterial({ center, light, color, inner, outer, strength }) {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      center: { value: center },
      lightPos: light,
      color: { value: new THREE.Color(color) },
      span: { value: new THREE.Vector2(inner, outer) },
      strength: { value: strength },
    },
    vertexShader: /* glsl */ `
varying vec3 vPosW;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vPosW = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}`,
    fragmentShader: /* glsl */ `
uniform vec3 center;
uniform vec3 lightPos;
uniform vec3 color;
uniform vec2 span;
uniform float strength;
varying vec3 vPosW;
void main() {
  vec3 ray = normalize(vPosW - cameraPosition);
  vec3 closest = cameraPosition + ray * dot(center - cameraPosition, ray);
  float miss = length(closest - center);
  float height = clamp((miss - span.x) / (span.y - span.x), 0.0, 1.0);
  float density = pow(1.0 - height, 3.4);
  float day = smoothstep(-0.6, 0.45, dot((closest - center) / max(miss, 1e-4), normalize(lightPos - center)));
  gl_FragColor = vec4(color * density * strength * (0.07 + 0.93 * day), 1.0);
  ${OUTPUT}
}`,
  });
}

/** A churning, glowing star surface. */
export function starMaterial(shared, { hot, mid, cool, scale = 3, boost = 1.25, contrast = 1 }) {
  return new THREE.ShaderMaterial({
    uniforms: {
      time: shared.time,
      hot: { value: new THREE.Color(hot) },
      mid: { value: new THREE.Color(mid) },
      cool: { value: new THREE.Color(cool) },
      scale: { value: scale },
      boost: { value: boost },
      contrast: { value: contrast },
    },
    vertexShader: /* glsl */ `
varying vec3 vLocal;
varying vec3 vNormalW;
varying vec3 vPosW;
void main() {
  vLocal = normalize(position);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 world = modelMatrix * vec4(position, 1.0);
  vPosW = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}`,
    fragmentShader: /* glsl */ `
uniform float time;
uniform vec3 hot;
uniform vec3 mid;
uniform vec3 cool;
uniform float scale;
uniform float boost;
uniform float contrast;
varying vec3 vLocal;
varying vec3 vNormalW;
varying vec3 vPosW;
${NOISE}
void main() {
  vec3 p = normalize(vLocal) * scale;
  float t = time * 0.06;
  float broad = fbm(p + vec3(t, -t * 0.6, t * 0.3), 4);
  float fine = fbm(p * 2.8 + vec3(broad * 2.0) - vec3(t * 1.2), 5);
  float grain = vnoise(p * 11.0 + vec3(0.0, t * 5.0, 0.0));
  float v = (broad * 0.42 + fine * 0.5 + grain * 0.08 - 0.5) * 2.6 * contrast + 0.52;
  vec3 color = mix(cool, mid, smoothstep(0.0, 0.5, v));
  color = mix(color, hot, smoothstep(0.5, 1.05, v));
  float face = max(dot(normalize(vNormalW), normalize(cameraPosition - vPosW)), 0.0);
  color *= mix(0.62, 1.12, pow(face, 0.5));
  color += mid * pow(1.0 - face, 3.0) * 0.7;
  gl_FragColor = vec4(color * boost, 1.0);
  ${OUTPUT}
}`,
  });
}

/** Saturn-style rings with gaps, plus the shadow the planet casts on them. */
export function ringMaterial({ center, light, planetRadius, inner, outer, colors }) {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    uniforms: {
      center: { value: center },
      lightPos: light,
      planetRadius: { value: planetRadius },
      span: { value: new THREE.Vector2(inner, outer) },
      dark: { value: new THREE.Color(colors[0]) },
      bright: { value: new THREE.Color(colors[1]) },
      opacity: { value: 1 },
    },
    vertexShader: /* glsl */ `
varying vec3 vPosW;
varying float vRadius;
void main() {
  vRadius = length(position.xy);
  vec4 world = modelMatrix * vec4(position, 1.0);
  vPosW = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}`,
    fragmentShader: /* glsl */ `
uniform vec3 center;
uniform vec3 lightPos;
uniform float planetRadius;
uniform vec2 span;
uniform vec3 dark;
uniform vec3 bright;
uniform float opacity;
varying vec3 vPosW;
varying float vRadius;
${NOISE}
void main() {
  float t = (vRadius - span.x) / (span.y - span.x);
  float n = vnoise(vec3(t * 55.0, 1.0, 2.0)) * 0.5 + vnoise(vec3(t * 160.0, 4.0, 2.0)) * 0.3 + vnoise(vec3(t * 390.0, 7.0, 2.0)) * 0.2;
  float faint = (1.0 - step(0.25, t)) * mix(0.12, 0.36, t / 0.25);
  float main1 = step(0.25, t) * (1.0 - smoothstep(0.63, 0.64, t)) * 0.96;
  float main2 = smoothstep(0.69, 0.70, t) * (1.0 - smoothstep(0.98, 1.0, t)) * 0.72;
  float density = (faint + main1 + main2) * (0.5 + 0.7 * n);
  density *= 0.12 + 0.88 * smoothstep(0.003, 0.008, abs(t - 0.915));
  vec3 L = normalize(lightPos - center);
  vec3 q = vPosW - center;
  float along = dot(q, L);
  float shadow = along < 0.0 ? smoothstep(planetRadius * 0.95, planetRadius * 1.04, length(q - L * along)) : 1.0;
  vec3 color = mix(dark, bright, n) * (0.1 + shadow * 1.25);
  gl_FragColor = vec4(color, clamp(density, 0.0, 1.0) * opacity);
  ${OUTPUT}
}`,
  });
}

/** Orbit line whose brightest part trails just behind the moving world. */
export function orbitMaterial({ color, base = 0.16, trail = 0.7 }) {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      color: { value: new THREE.Color(color) },
      head: { value: 0 },
      base: { value: base },
      trail: { value: trail },
    },
    vertexShader: /* glsl */ `
attribute float lap;
varying float vLap;
void main() {
  vLap = lap;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,
    fragmentShader: /* glsl */ `
uniform vec3 color;
uniform float head;
uniform float base;
uniform float trail;
varying float vLap;
void main() {
  float behind = fract(head - vLap);
  float alpha = base + trail * pow(1.0 - behind, 5.0);
  gl_FragColor = vec4(color, alpha);
  ${OUTPUT}
}`,
  });
}

/** Soft round points. Used for stars, galaxies, icy belts and debris. */
export function pointsMaterial(shared, { opacity = 1, maxSize = 48, minSize = 1, additive = true, fixedSize = false } = {}) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    defines: fixedSize ? { FIXED_SIZE: 1 } : {},
    uniforms: {
      pointScale: shared.pointScale,
      pixelRatio: shared.pixelRatio,
      opacity: { value: opacity },
      limits: { value: new THREE.Vector2(minSize, maxSize) },
    },
    vertexShader: /* glsl */ `
attribute vec3 tint;
attribute float size;
uniform float pointScale;
uniform float pixelRatio;
uniform vec2 limits;
varying vec3 vTint;
varying float vFade;
void main() {
  vec4 view = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * view;
  #ifdef FIXED_SIZE
  float wanted = size * pixelRatio;
  #else
  float wanted = size * pointScale / max(-view.z, 0.01);
  #endif
  float smallest = limits.x * pixelRatio;
  gl_PointSize = clamp(wanted, smallest, limits.y * pixelRatio);
  vFade = clamp(wanted / smallest, 0.15, 1.0);
  vTint = tint;
}`,
    fragmentShader: /* glsl */ `
uniform float opacity;
varying vec3 vTint;
varying float vFade;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float a = 1.0 - smoothstep(0.0, 1.0, d);
  a = a * a * opacity * vFade;
  if (a < 0.002) discard;
  gl_FragColor = vec4(vTint, a);
  ${OUTPUT}
}`,
  });
}

/** A thin glowing shell of gas, brightest at its edge. */
export function shellMaterial(shared, { color, scale = 2.5 }) {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      time: shared.time,
      color: { value: new THREE.Color(color) },
      opacity: { value: 0 },
      scale: { value: scale },
    },
    vertexShader: /* glsl */ `
varying vec3 vLocal;
varying vec3 vNormalW;
varying vec3 vPosW;
void main() {
  vLocal = normalize(position);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 world = modelMatrix * vec4(position, 1.0);
  vPosW = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}`,
    fragmentShader: /* glsl */ `
uniform float time;
uniform vec3 color;
uniform float opacity;
uniform float scale;
varying vec3 vLocal;
varying vec3 vNormalW;
varying vec3 vPosW;
${NOISE}
void main() {
  float face = abs(dot(normalize(vNormalW), normalize(cameraPosition - vPosW)));
  float edge = pow(1.0 - face, 2.2) * smoothstep(0.0, 0.16, face);
  float wisps = fbm(normalize(vLocal) * scale + time * 0.02, 5);
  float a = (edge * 1.5 + 0.05) * smoothstep(0.25, 0.75, wisps) * opacity;
  gl_FragColor = vec4(color * 1.3, a);
  ${OUTPUT}
}`,
  });
}

/** Glowing gas around the black hole. Artistic: no light paths are simulated. */
export function accretionMaterial(shared, { inner, outer }) {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { time: shared.time, span: { value: new THREE.Vector2(inner, outer) } },
    vertexShader: /* glsl */ `
varying vec2 vLocal;
void main() {
  vLocal = position.xy;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,
    fragmentShader: /* glsl */ `
uniform float time;
uniform vec2 span;
varying vec2 vLocal;
${NOISE}
void main() {
  float r = length(vLocal);
  float t = clamp((r - span.x) / (span.y - span.x), 0.0, 1.0);
  float a = atan(vLocal.y, vLocal.x);
  float swirl = a + 6.0 / sqrt(r) + time * 0.5 / pow(r / span.x, 1.5);
  vec3 q = vec3(cos(swirl) * 2.2, sin(swirl) * 2.2, r * 2.6);
  float streaks = fbm(q, 5);
  float rings = vnoise(vec3(r * 7.0, 2.0, 5.0));
  float heat = pow(1.0 - t, 1.7);
  vec3 color = mix(vec3(0.75, 0.13, 0.03), vec3(1.0, 0.52, 0.14), smoothstep(0.0, 0.45, heat));
  color = mix(color, vec3(1.0, 0.93, 0.78), smoothstep(0.45, 1.0, heat));
  float side = 0.72 + 0.5 * cos(a - 2.4);
  float alpha = smoothstep(0.0, 0.05, t) * (1.0 - smoothstep(0.62, 1.0, t));
  alpha *= (0.25 + 1.2 * smoothstep(0.3, 0.72, streaks)) * (0.65 + 0.35 * rings);
  gl_FragColor = vec4(color * (0.7 + heat * 1.3) * side, clamp(alpha, 0.0, 1.0));
  ${OUTPUT}
}`,
  });
}

/** Bright ring that always faces the camera, a drawn stand-in for bent light. */
export function haloMaterial(shared, { radius, size }) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { time: shared.time, radius: { value: radius / size } },
    vertexShader: /* glsl */ `
varying vec2 vLocal;
void main() {
  vLocal = uv * 2.0 - 1.0;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,
    fragmentShader: /* glsl */ `
uniform float time;
uniform float radius;
varying vec2 vLocal;
${NOISE}
void main() {
  float r = length(vLocal);
  float a = atan(vLocal.y, vLocal.x);
  float gap = r - radius * 1.06;
  float line = exp(-gap * gap * 9000.0);
  float wide = smoothstep(radius * 1.02, radius * 1.1, r) * exp(-max(gap, 0.0) * 13.0);
  float streaks = fbm(vec3(cos(a) * 2.0, sin(a) * 2.0, r * 16.0 - time * 0.12), 4);
  float side = 0.75 + 0.45 * cos(a - 2.4);
  float alpha = (line + wide * (0.35 + streaks * 0.75)) * (1.0 - smoothstep(0.7, 1.0, r));
  vec3 color = mix(vec3(1.0, 0.5, 0.14), vec3(1.0, 0.94, 0.8), line + wide * 0.4);
  gl_FragColor = vec4(color * side * 1.25, clamp(alpha, 0.0, 1.0));
  ${OUTPUT}
}`,
  });
}

/** An imagined window onto a different sky. */
export function portalMaterial(shared) {
  return new THREE.ShaderMaterial({
    uniforms: { time: shared.time },
    vertexShader: BODY_VERTEX,
    fragmentShader: /* glsl */ `
uniform float time;
varying vec2 vUv;
varying vec3 vNormalW;
varying vec3 vEastW;
varying vec3 vPosW;
${NOISE}
void main() {
  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vPosW);
  float face = max(dot(N, V), 0.0);
  vec3 q = normalize(refract(-V, N, 0.62));
  float turn = (1.0 - face) * 3.2 + time * 0.05;
  float c = cos(turn);
  float s = sin(turn);
  q = vec3(c * q.x - s * q.y, s * q.x + c * q.y, q.z);
  float mist = fbm(q * 3.0 + 5.0, 5);
  float glow = fbm(q * 2.0 + 19.0, 4);
  vec3 color = mix(vec3(0.015, 0.02, 0.10), vec3(0.16, 0.42, 1.0), pow(mist, 2.4) * 1.9);
  color += vec3(0.62, 0.25, 0.9) * pow(glow, 3.0) * 1.7;
  color += vec3(0.9) * step(0.984, hash13(floor(q * 42.0) + 50.0));
  float rim = pow(1.0 - face, 2.6);
  color = mix(color, vec3(0.45, 0.8, 1.0) * 1.35, clamp(rim, 0.0, 1.0));
  gl_FragColor = vec4(color, 1.0);
  ${OUTPUT}
}`,
  });
}
