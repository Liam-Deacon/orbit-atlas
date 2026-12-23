// On-screen shaders used only by the time-lapses.

import * as THREE from 'three';
import { NOISE, OUTPUT } from '../glsl.js';
import { solidTexture } from '../surfaces.js';

/**
 * A globe that can dissolve from one painted surface into the next, freeze over,
 * cloud up, glow with heat or sink under dust. `air` adds the Earth-only parts.
 */
export function globeMaterial({ light, bump = 0.05, ambient = [0.05, 0.065, 0.1], wrap = 0.2, air = false }) {
  const uniforms = {
    mapA: { value: solidTexture('#6b6a68') },
    mapB: { value: solidTexture('#6b6a68') },
    blend: { value: 0 },
    lightPos: light,
    lightColor: { value: new THREE.Color(1.65, 1.58, 1.48) },
    ambient: { value: new THREE.Color(...ambient) },
    bump: { value: bump },
    wrap: { value: wrap },
    heat: { value: 0 },
    rimColor: { value: new THREE.Color('#ffffff') },
    rimStrength: { value: 0 },
  };
  if (air) {
    Object.assign(uniforms, {
      skyMap: { value: solidTexture('#000000') },
      skyShift: { value: 0 },
      clouds: { value: 0 },
      cloudTint: { value: new THREE.Color('#ffffff') },
      lights: { value: 0 },
      ice: { value: new THREE.Vector2(120, 120) },
      sheets: { value: 0 },
      dust: { value: 0 },
    });
  }
  return new THREE.ShaderMaterial({
    defines: air ? { AIR: 1 } : {},
    uniforms,
    vertexShader: /* glsl */ `
varying vec2 vUv;
varying vec3 vLocal;
varying vec3 vNormalW;
varying vec3 vEastW;
varying vec3 vPosW;
void main() {
  vUv = uv;
  vLocal = position;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vEastW = mat3(modelMatrix) * vec3(normal.z, 0.0, -normal.x);
  vec4 world = modelMatrix * vec4(position, 1.0);
  vPosW = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}`,
    fragmentShader: /* glsl */ `
uniform sampler2D mapA;
uniform sampler2D mapB;
uniform float blend;
uniform vec3 lightPos;
uniform vec3 lightColor;
uniform vec3 ambient;
uniform float bump;
uniform float wrap;
uniform float heat;
uniform vec3 rimColor;
uniform float rimStrength;
#ifdef AIR
uniform sampler2D skyMap;
uniform float skyShift;
uniform float clouds;
uniform vec3 cloudTint;
uniform float lights;
uniform vec2 ice;
uniform float sheets;
uniform float dust;
#endif
varying vec2 vUv;
varying vec3 vLocal;
varying vec3 vNormalW;
varying vec3 vEastW;
varying vec3 vPosW;
${NOISE}
vec4 readMap(vec2 at) {
  return mix(texture2D(mapA, at), texture2D(mapB, at), blend);
}
#ifdef AIR
float sheetAt(vec3 p, float lat, float lon, float size, float ragged) {
  vec3 center = vec3(cos(lat) * cos(lon), sin(lat), -cos(lat) * sin(lon));
  float away = acos(clamp(dot(p, center), -1.0, 1.0)) + ragged;
  return 1.0 - smoothstep(size * 0.86, size, away);
}
// ice.x and ice.y are the northern and southern ice edges in degrees of latitude.
float iceAt(vec3 p) {
  float lat = degrees(asin(clamp(p.y, -1.0, 1.0)));
  float ragged = (fbm(p * 6.0 + 61.0, 5) - 0.5) * 30.0;
  float cover = smoothstep(ice.x - 2.0, ice.x + 2.0, lat + ragged);
  cover = max(cover, smoothstep(ice.y - 2.0, ice.y + 2.0, ragged - lat));
  if (sheets > 0.01) {
    float edge = radians(ragged) * 0.6;
    cover = max(cover, sheetAt(p, 1.05, -1.60, 0.37 * sheets, edge));
    cover = max(cover, sheetAt(p, 1.12, 0.38, 0.25 * sheets, edge));
  }
  return clamp(cover, 0.0, 1.0);
}
#endif
void main() {
  vec3 smoothN = normalize(vNormalW);
  vec3 east = normalize(vEastW + vec3(1e-5, 0.0, 0.0));
  vec3 north = normalize(cross(smoothN, east));
  vec3 L = normalize(lightPos - vPosW);
  vec3 V = normalize(cameraPosition - vPosW);

  vec4 surface = readMap(vUv);
  vec3 color = pow(surface.rgb, vec3(2.2));
  vec2 e = vec2(1.5 / 1024.0, 1.5 / 512.0);
  float squeeze = max(sin(vUv.y * 3.14159265), 0.12);
  float slopeE = (readMap(vUv + vec2(e.x, 0.0)).a - readMap(vUv - vec2(e.x, 0.0)).a) / (2.0 * e.x * 6.2831853 * squeeze);
  float slopeN = (readMap(vUv + vec2(0.0, e.y)).a - readMap(vUv - vec2(0.0, e.y)).a) / (2.0 * e.y * 3.14159265);
  vec3 N = normalize(smoothN - bump * (east * slopeE + north * slopeN));
  float facing = dot(smoothN, L);
  float day = pow(clamp((dot(N, L) + wrap) / (1.0 + wrap), 0.0, 1.0), 1.25);

  // Only orange rock glows, so pale crust and rusty land stay dark at night.
  float molten = smoothstep(0.3, 0.62, surface.r - surface.b) * heat;

  #ifdef AIR
  vec3 p = normalize(vLocal);
  float frozen = 0.0;
  if (ice.x < 100.0 || ice.y < 100.0 || sheets > 0.01) {
    frozen = iceAt(p);
    float cracks = smoothstep(0.0, 0.03, abs(fbm(p * 9.0 + 20.0, 4) - 0.5));
    color = mix(color, vec3(0.72, 0.84, 0.93) * (0.82 + 0.18 * cracks), frozen * 0.96);
  }
  float sea = smoothstep(0.03, 0.16, surface.b - surface.r) * (1.0 - frozen);
  vec2 skyUv = vec2(vUv.x + skyShift, vUv.y);
  float cloud = texture2D(skyMap, skyUv).r * clouds;
  float shade = texture2D(skyMap, skyUv + vec2(0.003, 0.002)).r * clouds;
  float glint = pow(max(dot(smoothN, normalize(L + V)), 0.0), 60.0) * sea;
  vec3 lit = color * (1.0 - shade * 0.35) * (lightColor * day + ambient) + lightColor * glint * 0.45;
  lit += color * molten * 1.8;
  float cloudDay = pow(clamp((facing + wrap) / (1.0 + wrap), 0.0, 1.0), 1.1);
  lit = mix(lit, cloudTint * (lightColor * cloudDay * 0.9 + ambient * 1.3), cloud * 0.88);
  float town = texture2D(skyMap, vUv).g * lights;
  lit += vec3(1.0, 0.62, 0.26) * town * (1.0 - smoothstep(-0.2, 0.08, facing)) * (1.0 - cloud * 0.8) * 1.5;
  if (dust > 0.01) {
    float smoke = 0.72 + 0.28 * fbm(p * 5.0 + vec3(skyShift * 9.0), 4);
    lit = mix(lit, vec3(0.20, 0.13, 0.09) * (0.18 + cloudDay), clamp(dust * smoke, 0.0, 1.0));
  }
  #else
  vec3 lit = color * (lightColor * day + ambient) + color * molten * 1.8;
  #endif

  float edge = pow(1.0 - max(dot(smoothN, V), 0.0), 3.0);
  lit += rimColor * rimStrength * edge * (0.06 + 0.94 * smoothstep(-0.35, 0.5, facing));
  gl_FragColor = vec4(lit, 1.0);
  ${OUTPUT}
}`,
  });
}

/**
 * Gas and dust. Each grain has a place in the first cloud and another in the disc,
 * and `collapse` slides it between the two. `giants` are the radii of cleared gaps.
 */
export function discMaterial(shared) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      pointScale: shared.pointScale,
      pixelRatio: shared.pixelRatio,
      spin: { value: 0 },
      collapse: { value: 0 },
      amount: { value: 1 },
      grain: { value: 1 },
      gaps: { value: 0 },
      giants: { value: new THREE.Vector4(21, 27, 33, 39) },
    },
    vertexShader: /* glsl */ `
attribute vec4 cloud;
attribute vec4 disc;
uniform float pointScale;
uniform float pixelRatio;
uniform float spin;
uniform float collapse;
uniform float grain;
uniform float gaps;
uniform vec4 giants;
varying vec3 vTint;
varying float vPick;
varying float vShow;
float gapAt(float r, float middle, float width) {
  float d = (r - middle) / width;
  return exp(-d * d);
}
void main() {
  // cloud: angle, radius, height, pick. disc: radius, height, size, warmth.
  float r = mix(cloud.y, disc.x, collapse);
  float angle = cloud.x + spin * 7.0 / pow(disc.x + 2.0, 1.5);
  vec3 place = vec3(cos(angle) * r, mix(cloud.z, disc.y, collapse), -sin(angle) * r);
  vec4 view = modelViewMatrix * vec4(place, 1.0);
  gl_Position = projectionMatrix * view;
  float wanted = disc.z * grain * pointScale / max(-view.z, 0.01);
  gl_PointSize = clamp(wanted, pixelRatio, 26.0 * pixelRatio);
  float gap = max(gapAt(disc.x, giants.x, 1.7), gapAt(disc.x, giants.y, 1.5));
  gap = max(gap, max(gapAt(disc.x, giants.z, 1.2), gapAt(disc.x, giants.w, 1.2)));
  vShow = (1.0 - gap * gaps) * clamp(wanted / pixelRatio, 0.2, 1.0);
  vec3 cold = mix(vec3(0.26, 0.36, 0.72), vec3(0.62, 0.34, 0.52), cloud.w);
  vec3 dusty = mix(vec3(0.42, 0.56, 0.82), vec3(1.0, 0.58, 0.26), disc.w);
  vTint = mix(cold, dusty, collapse);
  vPick = cloud.w;
}`,
    fragmentShader: /* glsl */ `
uniform float amount;
varying vec3 vTint;
varying float vPick;
varying float vShow;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float a = 1.0 - smoothstep(0.0, 1.0, d);
  a = a * a * vShow * smoothstep(0.0, 0.15, amount * 1.15 - vPick) * 0.6;
  if (a < 0.003) discard;
  gl_FragColor = vec4(vTint, a);
  ${OUTPUT}
}`,
  });
}
