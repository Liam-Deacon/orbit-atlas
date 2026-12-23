// Procedural planet surfaces. Each one is painted once on the GPU into a
// texture (color in RGB, height in A), then reused every frame. That keeps the
// detail high and the per-frame cost low. Work is queued, one surface per frame.

import * as THREE from 'three';
import { NOISE } from './glsl.js';
import { createEarthMask } from './earth-mask.js';
import { TIMELAPSE_SURFACES } from './timelapse/surfaces.js';

const HELPERS = /* glsl */ `
uniform float uSeed;
uniform vec3 uA;
uniform vec3 uB;
uniform vec3 uC;
uniform vec3 uD;
uniform vec4 uP;
uniform sampler2D uMask;

// Unit vector for a latitude and longitude in degrees.
vec3 place(float lat, float lon) {
  lat = radians(lat);
  lon = radians(lon);
  return vec3(cos(lat) * cos(lon), sin(lat), -cos(lat) * sin(lon));
}
float arc(vec3 a, vec3 b) { return acos(clamp(dot(a, b), -1.0, 1.0)); }
float spot(vec3 p, vec3 center, float size, float wobble) {
  return 1.0 - smoothstep(size * 0.6, size * 1.25, arc(p, center) + wobble);
}
// x: height change, y: fresh bright material
vec2 craters(vec3 p, float freq, float density) {
  vec3 q = p * freq + uSeed * 3.7;
  vec3 cell = floor(q);
  float h = 0.0;
  float bright = 0.0;
  for (int x = -1; x <= 1; x++) {
    for (int y = -1; y <= 1; y++) {
      for (int z = -1; z <= 1; z++) {
        vec3 c = cell + vec3(float(x), float(y), float(z));
        float pick = hash13(c + 17.0);
        if (pick > density) continue;
        vec3 r = hash33(c);
        float size = mix(0.12, 0.44, r.x * r.x);
        float d = length(q - (c + 0.5 + (r.yzx - 0.5) * 0.6)) / size;
        if (d < 1.0) h += mix(-1.0, 0.4, d * d * d);
        else h += 0.4 * (1.0 - smoothstep(1.0, 1.7, d));
        if (r.z > 0.78) bright += 1.0 - smoothstep(0.3, 1.9, d);
      }
    }
  }
  return vec2(clamp(h, -1.0, 0.7), clamp(bright, 0.0, 1.0));
}
float rays(vec3 p, vec3 center, float reach) {
  float d = arc(p, center);
  vec3 u = normalize(cross(center, vec3(0.0, 1.0, 0.0)));
  vec3 v = cross(center, u);
  float a = atan(dot(p, v), dot(p, u));
  float streak = vnoise(vec3(cos(a) * 7.0, sin(a) * 7.0, uSeed + 3.0));
  return smoothstep(0.45, 0.85, streak) * exp(-d / reach) + (1.0 - smoothstep(0.02, 0.07, d));
}
`;

const EARTH_LAND = /* glsl */ `
vec3 readMask(vec2 uv, float radius) {
  vec3 total = texture2D(uMask, uv).rgb * 2.0;
  float weight = 2.0;
  for (int i = 0; i < 12; i++) {
    float a = float(i) * 0.5235988;
    float reach = (i % 2 == 0) ? radius : radius * 0.5;
    total += texture2D(uMask, uv + vec2(cos(a) * 0.5, sin(a)) * reach).rgb;
    weight += 1.0;
  }
  return total / weight;
}
vec2 coastWarp(vec3 p) {
  return (vec2(fbm(p * 6.0 + 2.0, 5), fbm(p * 6.0 + 23.0, 5)) - 0.5) * vec2(0.016, 0.026);
}
float landAt(vec3 p, vec3 mask) {
  return smoothstep(0.45, 0.55, mask.r + (fbm(p * 16.0 + 5.0, 5) - 0.5) * 0.42);
}
float iceAt(vec3 p, float land) {
  float lat = abs(asin(clamp(p.y, -1.0, 1.0))) / 1.5708;
  float ragged = (fbm(p * 7.0 + 61.0, 5) - 0.5) * 0.16;
  float polar = smoothstep(0.74, 0.8, lat + ragged) * land;
  float sea = smoothstep(0.86, 0.9, lat + ragged);
  float greenland = spot(p, place(73.0, -41.0), 0.2, ragged) * land;
  return max(max(polar, sea), greenland);
}
`;

const SURFACES = {
  rock: /* glsl */ `
    float n = fbm(p * uP.x + uSeed, 6);
    float m = fbm(p * uP.x * 2.7 + uSeed * 1.7 + 9.0, 5);
    vec2 c1 = craters(p, uP.y, 0.5);
    vec2 c2 = craters(p + 3.1, uP.y * 2.3, 0.6);
    vec2 c3 = craters(p + 7.7, uP.y * 5.0, 0.6);
    float cr = c1.x * 0.55 + c2.x * 0.3 + c3.x * 0.16;
    vec3 col = mix(uA, uB, smoothstep(0.3, 0.7, n));
    col = mix(col, uC, smoothstep(0.52, 0.76, m) * 0.4);
    col *= 1.0 + cr * uP.z * 0.35;
    col = mix(col, uC, clamp((c1.y * 0.6 + c2.y * 0.4) * uP.w, 0.0, 0.85));
    return vec4(col, 0.5 + (n - 0.5) * 0.5 + cr * uP.z * 0.4);
  `,

  moon: /* glsl */ `
    float w = (fbm(p * 5.0 + 3.0, 5) - 0.5) * 0.34;
    float maria = 0.0;
    maria = max(maria, spot(p, place(33.0, -16.0), 0.33, w));
    maria = max(maria, spot(p, place(27.0, 18.0), 0.2, w));
    maria = max(maria, spot(p, place(8.0, 31.0), 0.25, w));
    maria = max(maria, spot(p, place(17.0, 59.0), 0.13, w * 0.5));
    maria = max(maria, spot(p, place(14.0, -53.0), 0.36, w));
    maria = max(maria, spot(p, place(-20.0, -17.0), 0.2, w));
    maria = max(maria, spot(p, place(-24.0, -39.0), 0.12, w * 0.6));
    maria = max(maria, spot(p, place(-8.0, 51.0), 0.18, w));
    maria = max(maria, spot(p, place(-15.0, 35.0), 0.1, w * 0.6));
    vec2 c1 = craters(p, 6.0, 0.5);
    vec2 c2 = craters(p + 3.1, 14.0, 0.6);
    vec2 c3 = craters(p + 7.7, 32.0, 0.6);
    float cr = (c1.x * 0.5 + c2.x * 0.34 + c3.x * 0.2) * (1.0 - maria * 0.7);
    float n = fbm(p * 4.0 + 8.0, 6);
    vec3 col = mix(uB, uC, smoothstep(0.4, 0.7, n) * 0.6);
    col = mix(col, uA * (0.72 + n * 0.45), maria * 0.88);
    col *= 1.0 + cr * 0.34;
    float r = rays(p, place(-43.0, -11.0), 0.42) + rays(p, place(10.0, -20.0), 0.16) * 0.8 + rays(p, place(24.0, -47.0), 0.12) * 0.7;
    col = mix(col, vec3(0.97, 0.95, 0.92), clamp(r, 0.0, 1.0) * 0.5);
    return vec4(col, 0.5 + (n - 0.5) * 0.3 * (1.0 - maria) + cr * 0.42);
  `,

  venus: /* glsl */ `
    vec3 q = p * vec3(1.6, 3.4, 1.6);
    float w = fbm(q + uSeed, 5);
    float n = fbm((q + vec3(w * 1.8, abs(p.y) * 1.6, w)) * 1.5 + 4.0, 6);
    float s = fbm(vec3(p.x * 2.0, p.y * 7.0 + w * 3.0, p.z * 2.0) + 8.0, 5);
    vec3 col = mix(uA, uB, smoothstep(0.25, 0.72, n));
    col = mix(col, uC, smoothstep(0.45, 0.8, s) * 0.6);
    return vec4(col, 0.5);
  `,

  earth: /* glsl */ `
    vec2 where = uv + coastWarp(p);
    vec3 mask = readMask(where, 0.008);
    vec3 wide = readMask(where, 0.035);
    float land = landAt(p, mask);
    float lat = abs(asin(clamp(p.y, -1.0, 1.0))) / 1.5708;
    float n = fbm(p * 5.0 + 31.0, 6);
    float fine = fbm(p * 24.0 + 13.0, 5);
    float ridge = 1.0 - abs(fbm(p * 11.0 + 41.0, 6) * 2.0 - 1.0);
    float hills = clamp(wide.b * 1.3 * ridge + (n - 0.42) * 0.4, 0.0, 1.0);

    vec3 forest = mix(vec3(0.10, 0.32, 0.13), vec3(0.20, 0.45, 0.18), fine);
    vec3 grass = mix(vec3(0.36, 0.50, 0.20), vec3(0.56, 0.60, 0.30), fine);
    vec3 sand = mix(vec3(0.76, 0.60, 0.36), vec3(0.93, 0.80, 0.55), fine);
    vec3 taiga = mix(vec3(0.20, 0.34, 0.20), vec3(0.46, 0.46, 0.34), n);
    vec3 col = mix(forest, grass, smoothstep(0.42, 0.62, n + (1.0 - smoothstep(0.0, 0.25, lat)) * -0.12));
    col = mix(col, taiga, smoothstep(0.52, 0.68, lat));
    col = mix(col, sand, smoothstep(0.24, 0.6, wide.g + (n - 0.5) * 0.4));
    col = mix(col, vec3(0.46, 0.38, 0.29), smoothstep(0.3, 0.6, hills) * 0.75);
    col = mix(col, vec3(0.96), smoothstep(0.62, 0.85, hills + lat * 0.2) * 0.8);

    float shelf = smoothstep(0.02, 0.42, wide.r);
    vec3 sea = mix(vec3(0.02, 0.15, 0.40), vec3(0.04, 0.27, 0.58), fbm(p * 2.6 + 90.0, 4));
    sea = mix(sea, vec3(0.13, 0.56, 0.72), shelf * 0.7);
    col = mix(sea, col, land);
    float ice = iceAt(p, land);
    col = mix(col, vec3(0.93, 0.97, 1.0), ice);
    float height = max(land * (0.3 + hills * 0.65 + (fine - 0.5) * 0.12), ice * 0.4);
    return vec4(col, height);
  `,

  // R: clouds, G: city lights
  earthsky: /* glsl */ `
    vec3 q = p * vec3(1.0, 1.7, 1.0) * 2.1;
    float w = fbm(q + 3.0, 5);
    float c = fbm(q * 1.7 + vec3(w * 2.6, w * 0.8, -w * 2.0), 8);
    float storms = 0.05 * cos(p.y * 12.6) - 0.02;
    float cloud = smoothstep(0.50, 0.72, c + storms);
    cloud = max(cloud, smoothstep(0.55, 0.8, fbm(q * 4.0 + w * 3.0, 6) + storms) * 0.7);
    vec3 mask = readMask(uv + coastWarp(p), 0.008);
    float land = landAt(p, mask) * (1.0 - iceAt(p, 1.0));
    float towns = smoothstep(0.52, 0.72, fbm(p * 7.0 + 70.0, 4)) * smoothstep(0.55, 0.8, vnoise(p * 95.0));
    float lat = abs(p.y);
    float lights = towns * land * (1.0 - mask.g * 0.9) * (1.0 - smoothstep(0.82, 0.93, lat));
    return vec4(cloud, lights, 0.0, 1.0);
  `,

  mars: /* glsl */ `
    float n = fbm(p * 2.4 + uSeed, 6);
    float m = fbm(p * 7.0 + uSeed * 2.0, 6);
    vec3 col = mix(uA, uB, smoothstep(0.33, 0.68, n));
    float dark = smoothstep(0.48, 0.66, fbm(p * 1.8 + vec3(4.0, 9.0, 2.0), 6)) * (1.0 - smoothstep(0.55, 0.85, abs(p.y)));
    col = mix(col, uC, dark * 0.72);
    col *= 0.88 + m * 0.26;
    vec2 c1 = craters(p, 6.0, 0.4);
    vec2 c2 = craters(p + 3.1, 15.0, 0.5);
    float cr = c1.x * 0.5 + c2.x * 0.3;
    col *= 1.0 + cr * 0.2;
    vec3 mid = place(-9.0, -70.0);
    vec3 east = normalize(place(-9.0, -69.0) - mid);
    float across = abs(p.y - mid.y + (m - 0.5) * 0.12);
    float along = abs(dot(p, east));
    float canyon = step(0.2, dot(p, mid)) * (1.0 - smoothstep(0.012, 0.045, across)) * (1.0 - smoothstep(0.32, 0.52, along));
    col = mix(col, vec3(0.23, 0.10, 0.07), canyon * 0.85);
    float peak = spot(p, place(18.0, -134.0), 0.1, 0.0);
    peak = max(peak, spot(p, place(1.0, -112.0), 0.06, 0.0));
    peak = max(peak, spot(p, place(11.0, -104.0), 0.06, 0.0));
    peak = max(peak, spot(p, place(-9.0, -120.0), 0.06, 0.0));
    col = mix(col, vec3(0.86, 0.58, 0.40), peak * 0.6);
    float cap = max(smoothstep(0.945, 0.965, p.y + (m - 0.5) * 0.06), smoothstep(0.965, 0.98, -p.y + (m - 0.5) * 0.05));
    col = mix(col, vec3(0.97, 0.95, 0.93), cap);
    return vec4(col, 0.45 + (n - 0.5) * 0.35 + cr * 0.3 - canyon * 0.35 + peak * 0.4);
  `,

  // uP: band contrast, turbulence, red spot on/off, band frequency
  gas: /* glsl */ `
    float t1 = fbm(vec3(p.x * 3.0, p.y * 9.0, p.z * 3.0) + uSeed, 5) - 0.5;
    float t2 = fbm(vec3(p.x * 6.0, p.y * 30.0, p.z * 6.0) + uSeed + t1 * 4.0, 7) - 0.5;
    vec3 center = place(-21.0, 15.0);
    vec3 east = normalize(cross(vec3(0.0, 1.0, 0.0), center));
    vec3 north = cross(center, east);
    vec2 local = vec2(dot(p, east) / 0.25, dot(p, north) / 0.125);
    float facing = step(0.0, dot(p, center)) * uP.z;
    float r = length(local) + (1.0 - facing) * 9.0;
    float y = p.y + (t1 * 0.05 + t2 * 0.03) * uP.y;
    y += sign(local.y) * 0.05 * exp(-r * r * 0.7) * facing;
    float f = uP.w;
    float band = sin(y * 23.0 * f) * 0.5 + sin(y * 11.0 * f + 1.3) * 0.35 + sin(y * 49.0 * f + 0.6) * 0.22;
    vec3 col = mix(uA, uB, smoothstep(-0.05, 0.75, band) * uP.x);
    col = mix(col, uC, smoothstep(0.1, 0.9, -band) * 0.8);
    col *= 1.0 + t2 * 0.5 * uP.y;
    col = mix(col, uD, smoothstep(0.68, 0.97, abs(p.y)) * 0.65);
    float swirl = fbm(vec3(cos(r * 8.0 + atan(local.y, local.x)), sin(r * 8.0 + atan(local.y, local.x)), r * 3.0) * 1.4 + 6.0, 4);
    col = mix(col, uC, smoothstep(0.82, 1.0, r) * (1.0 - smoothstep(1.05, 1.5, r)) * 0.85);
    col = mix(col, vec3(0.78, 0.27, 0.14) * (0.75 + swirl * 0.5), 1.0 - smoothstep(0.8, 1.02, r));
    return vec4(col, 0.5);
  `,

  // uP: band contrast, dark spot, white streaks
  icegiant: /* glsl */ `
    float t = fbm(vec3(p.x * 2.0, p.y * 9.0, p.z * 2.0) + uSeed, 5) - 0.5;
    float y = p.y + t * 0.12;
    float band = sin(y * 9.0) * 0.6 + sin(y * 21.0 + 1.0) * 0.3;
    vec3 col = mix(uA, uB, 0.5 + 0.5 * band * uP.x);
    col = mix(col, uC, smoothstep(0.55, 1.0, p.y) * 0.35);
    float streak = smoothstep(0.62, 0.78, fbm(vec3(p.x * 3.0, p.y * 34.0, p.z * 3.0) + uSeed * 2.0, 6));
    col = mix(col, uC, streak * uP.z * 0.75);
    vec3 center = place(-22.0, 20.0);
    vec3 east = normalize(cross(vec3(0.0, 1.0, 0.0), center));
    vec2 local = vec2(dot(p, east) / 0.24, (p.y - center.y) / 0.11);
    float storm = (1.0 - smoothstep(0.6, 1.1, length(local))) * step(0.0, dot(p, center));
    col = mix(col, uA * 0.42, storm * uP.y * 0.8);
    float rim = smoothstep(0.8, 1.05, length(local)) * (1.0 - smoothstep(1.1, 1.4, length(local))) * step(local.y, 0.0) * step(0.0, dot(p, center));
    col = mix(col, uC, rim * uP.y * 0.7);
    return vec4(col, 0.5);
  `,

  io: /* glsl */ `
    float n = fbm(p * 2.6 + uSeed, 6);
    float m = fbm(p * 8.0 + 4.0, 5);
    vec3 col = mix(uA, uB, smoothstep(0.35, 0.65, n));
    col = mix(col, vec3(0.62, 0.50, 0.22), smoothstep(0.55, 0.75, m) * 0.6);
    col = mix(col, uC, smoothstep(0.72, 0.98, abs(p.y) + (n - 0.5) * 0.3) * 0.6);
    for (int i = 0; i < 16; i++) {
      vec3 center = normalize(hash33(vec3(float(i) * 3.1 + uSeed, 7.0, 2.0)) - 0.5);
      float size = 0.05 + 0.07 * hash13(vec3(float(i), 3.0, 9.0));
      float d = arc(p, center) + (m - 0.5) * 0.05;
      float halo = smoothstep(size * 1.2, size * 1.8, d) * (1.0 - smoothstep(size * 1.9, size * 3.0, d));
      col = mix(col, uC, halo * (i < 6 ? 0.8 : 0.25));
      col = mix(col, vec3(0.13, 0.08, 0.05), 1.0 - smoothstep(size * 0.4, size, d));
    }
    return vec4(col, 0.5);
  `,

  europa: /* glsl */ `
    float n = fbm(p * 3.0 + uSeed, 6);
    vec3 col = mix(uA, uB, smoothstep(0.35, 0.62, n));
    vec3 wob = (vec3(fbm(p * 3.0 + 1.0, 4), fbm(p * 3.0 + 7.0, 4), fbm(p * 3.0 + 15.0, 4)) - 0.5) * 0.3;
    float lines = 0.0;
    for (int i = 0; i < 24; i++) {
      vec3 r = hash33(vec3(float(i) * 1.7 + uSeed, 2.0, 5.0));
      float d = abs(dot(p + wob, normalize(r - 0.5)) - (hash13(r * 40.0) - 0.5) * 0.9);
      float width = 0.004 + 0.011 * r.x;
      float extent = smoothstep(0.42, 0.55, vnoise(p * 1.7 + float(i) * 5.0));
      lines = max(lines, (1.0 - smoothstep(width * 0.4, width * 1.6, d)) * extent * (0.5 + 0.5 * r.y));
    }
    col = mix(col, uC, lines * 0.85);
    float freckles = smoothstep(0.62, 0.75, fbm(p * 13.0 + 30.0, 5)) * smoothstep(0.5, 0.62, fbm(p * 2.0 + 12.0, 4));
    col = mix(col, uC, freckles * 0.45);
    return vec4(col, 0.5 + (n - 0.5) * 0.2 + lines * 0.3);
  `,

  ganymede: /* glsl */ `
    float n = fbm(p * 2.0 + uSeed, 5);
    float plate = smoothstep(0.46, 0.53, n);
    float angle = floor(fbm(p * 1.3 + 9.0, 3) * 7.0);
    vec3 dir = normalize(hash33(vec3(angle, 4.0, uSeed)) - 0.5);
    float groove = sin(dot(p, dir) * 90.0 + fbm(p * 5.0, 4) * 6.0) * 0.5 + 0.5;
    vec2 c1 = craters(p, 7.0, 0.45);
    vec2 c2 = craters(p + 3.1, 17.0, 0.5);
    float cr = c1.x * 0.5 + c2.x * 0.3;
    vec3 col = mix(uA * (0.8 + fbm(p * 9.0, 5) * 0.4), uB * (0.86 + groove * 0.16), plate);
    col = mix(col, uC, clamp(c1.y * 0.7 + c2.y * 0.4, 0.0, 0.85));
    col = mix(col, uC, smoothstep(0.8, 0.98, abs(p.y) + (n - 0.5) * 0.25) * 0.6);
    return vec4(col, 0.4 + plate * (0.12 + groove * 0.12) + cr * 0.32);
  `,

  enceladus: /* glsl */ `
    float n = fbm(p * 3.4 + uSeed, 6);
    vec2 c1 = craters(p, 8.0, 0.4);
    float north = smoothstep(-0.2, 0.5, p.y);
    vec3 col = mix(uA, uB, smoothstep(0.35, 0.6, n));
    float stripes = 0.0;
    float wobble = (fbm(p * 8.0, 4) - 0.5) * 0.09;
    for (int i = 0; i < 4; i++) {
      float d = abs(p.x + wobble - (float(i) - 1.5) * 0.15);
      stripes = max(stripes, 1.0 - smoothstep(0.012, 0.04, d));
    }
    stripes *= smoothstep(0.78, 0.9, -p.y) * (1.0 - smoothstep(0.3, 0.45, abs(p.z)));
    float cracks = 1.0 - smoothstep(0.0, 0.025, abs(fbm(p * 3.2 + 40.0, 4) - 0.5));
    col = mix(col, uC, max(stripes, cracks * 0.35 * (1.0 - north)));
    col *= 1.0 + c1.x * 0.12 * north;
    return vec4(col, 0.5 + c1.x * 0.3 * north - stripes * 0.3 - cracks * 0.12);
  `,

  triton: /* glsl */ `
    float n = fbm(p * 3.0 + uSeed, 6);
    float melon = abs(fbm(p * 10.0 + 5.0, 4) - 0.5) * 2.0;
    float cap = smoothstep(-0.05, 0.3, -p.y + (n - 0.5) * 0.5);
    vec3 col = mix(uA * (0.8 + melon * 0.5), uB, cap);
    float s = smoothstep(0.62, 0.76, fbm(vec3(p.x * 4.0, p.y * 14.0, p.z * 4.0) + 21.0, 5));
    col = mix(col, uC, s * cap * 0.7);
    return vec4(col, 0.5 + (melon - 0.3) * 0.25 * (1.0 - cap));
  `,

  pluto: /* glsl */ `
    float n = fbm(p * 2.8 + uSeed, 6);
    vec2 c1 = craters(p, 7.0, 0.42);
    vec3 col = mix(uA, uB, smoothstep(0.38, 0.62, n));
    col = mix(col, vec3(0.24, 0.13, 0.10), (1.0 - smoothstep(0.1, 0.3, abs(p.y + 0.12 + (n - 0.5) * 0.3))) * smoothstep(0.42, 0.56, fbm(p * 1.4 + 3.0, 4)) * 0.8);
    vec3 center = place(12.0, 0.0);
    vec3 east = normalize(cross(vec3(0.0, 1.0, 0.0), center));
    vec3 north = cross(center, east);
    vec2 h = vec2(dot(p, east), dot(p, north)) / 0.42 + (n - 0.5) * 0.25;
    h.y += 0.1;
    float k = h.x * h.x + h.y * h.y - 1.0;
    float shape = k * k * k - h.x * h.x * h.y * h.y * h.y;
    float heart = (1.0 - smoothstep(-0.05, 0.08, shape)) * step(0.0, dot(p, center));
    float cells = smoothstep(0.02, 0.1, abs(fbm(p * 13.0 + 2.0, 3) - 0.5));
    col *= 1.0 + c1.x * 0.2 * (1.0 - heart);
    col = mix(col, uC * (0.93 + cells * 0.07), heart * 0.95);
    return vec4(col, mix(0.5 + (n - 0.5) * 0.5 + c1.x * 0.3, 0.42, heart));
  `,

  lava: /* glsl */ `
    float n = fbm(p * 3.0 + uSeed, 6);
    float m = fbm(p * 7.0 + n * 3.0 + 6.0, 6);
    float crack = 1.0 - smoothstep(0.0, 0.07, abs(m - 0.5));
    float pool = smoothstep(0.56, 0.7, n);
    float hot = clamp(crack * 0.85 + pool, 0.0, 1.0);
    vec3 crust = mix(uA, uB, m);
    vec3 col = mix(crust, uC, hot);
    col = mix(col, vec3(1.0, 0.86, 0.5), smoothstep(0.75, 1.0, hot) * 0.6);
    return vec4(col, 0.5 + (m - 0.5) * 0.4 - hot * 0.15);
  `,

  // Imagined worlds that always turn one face (+X) to their star.
  exo: /* glsl */ `
    float n = fbm(p * 2.6 + uSeed, 6);
    float m = fbm(p * 8.0 + uSeed, 5);
    float toward = p.x + (n - 0.5) * 0.7;
    float land = smoothstep(0.5, 0.56, n + uP.x);
    vec3 day = mix(uA, uB * (0.8 + m * 0.4), land);
    vec3 col = mix(uC * (0.86 + m * 0.2), day, smoothstep(uP.y, uP.y + 0.24, toward));
    float cloud = smoothstep(0.54, 0.74, fbm(p * vec3(2.4, 4.0, 2.4) + n * 2.0 + 50.0, 7)) * uP.z;
    col = mix(col, vec3(0.97), cloud);
    return vec4(col, 0.4 + land * 0.2 + (m - 0.5) * 0.3);
  `,

  // The faint band of light behind everything.
  sky: /* glsl */ `
    vec3 pole = normalize(vec3(0.35, 0.8, 0.48));
    float height = dot(p, pole);
    float n = fbm(p * 3.0 + 4.0, 6);
    float dust = fbm(p * 5.0 + n * 2.0 + 30.0, 7);
    float band = exp(-height * height * 13.0);
    float core = exp(-pow(arc(p, normalize(cross(pole, vec3(0.2, 0.1, 1.0)))), 2.0) * 1.6);
    vec3 col = vec3(0.012, 0.020, 0.050);
    col += vec3(0.05, 0.08, 0.19) * band * (0.35 + n);
    col += vec3(0.22, 0.15, 0.12) * band * core * n;
    col += vec3(0.07, 0.03, 0.11) * smoothstep(0.52, 0.78, fbm(p * 1.8 + 12.0, 5));
    col += vec3(0.01, 0.06, 0.08) * smoothstep(0.54, 0.8, fbm(p * 2.1 + 70.0, 5));
    col *= 1.0 - smoothstep(0.48, 0.66, dust) * band * 0.75;
    col += (hash13(vec3(gl_FragCoord.xy, 3.0)) - 0.5) / 170.0;
    return vec4(col, 1.0);
  `,

  ...TIMELAPSE_SURFACES,
};

const VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

function fragmentFor(kind) {
  const usesEarth = kind === 'earth' || kind === 'earthsky';
  return /* glsl */ `
varying vec2 vUv;
${NOISE}
${HELPERS}
${usesEarth ? EARTH_LAND : ''}
vec4 surface(vec3 p, vec2 uv) {
${SURFACES[kind]}
}
void main() {
  float turn = 6.28318530718 * vUv.x;
  float down = 3.14159265359 * (1.0 - vUv.y);
  vec3 p = vec3(-cos(turn) * sin(down), cos(down), sin(turn) * sin(down));
  gl_FragColor = clamp(surface(p, vUv), 0.0, 1.0);
}`;
}

/** Raw display-space bytes as a vector. The planet shader decodes them later. */
function rawColor(hex) {
  const n = Number.parseInt(hex.slice(1), 16);
  return new THREE.Vector3((n >> 16) & 255, (n >> 8) & 255, n & 255).divideScalar(255);
}

/** One-pixel stand-in used until the real surface has been painted. */
export function solidTexture(hex, alpha = 128) {
  const c = rawColor(hex).multiplyScalar(255);
  const texture = new THREE.DataTexture(new Uint8Array([c.x, c.y, c.z, alpha]), 1, 1);
  texture.needsUpdate = true;
  return texture;
}

export class SurfaceBaker {
  constructor(renderer, { maxSize = 2048 } = {}) {
    this.renderer = renderer;
    this.maxSize = maxSize;
    this.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    this.queue = [];
    this.cache = new Map();
    this.targets = [];
    this.materials = new Map();
    this.camera = new THREE.Camera();
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    this.quad.frustumCulled = false;
    this.scene = new THREE.Scene();
    this.scene.add(this.quad);
    this.mask = null;
  }

  /** Queues a surface. `apply(texture)` runs as soon as it is ready. */
  request(spec, apply, priority = 1) {
    const key = JSON.stringify([spec.kind, spec.colors, spec.params, spec.seed, spec.size]);
    const known = this.cache.get(key);
    if (known) {
      if (known.texture) apply(known.texture);
      else {
        known.callbacks.push(apply);
        known.priority = Math.max(known.priority, priority);
      }
      return;
    }
    const job = { spec, callbacks: [apply], priority, texture: null };
    this.cache.set(key, job);
    this.queue.push(job);
  }

  /** Paints the most important waiting surface. Returns false when idle. */
  step() {
    if (!this.queue.length) return false;
    let best = 0;
    for (let i = 1; i < this.queue.length; i += 1) {
      if (this.queue[i].priority > this.queue[best].priority) best = i;
    }
    const [job] = this.queue.splice(best, 1);
    job.texture = this.bake(job.spec);
    for (const apply of job.callbacks) apply(job.texture);
    job.callbacks.length = 0;
    return true;
  }

  bake(spec) {
    const width = Math.min(this.maxSize, spec.size ?? 1024);
    const target = new THREE.WebGLRenderTarget(width, width / 2, {
      depthBuffer: false,
      generateMipmaps: true,
      minFilter: THREE.LinearMipmapLinearFilter,
      magFilter: THREE.LinearFilter,
      wrapS: THREE.RepeatWrapping,
      wrapT: THREE.ClampToEdgeWrapping,
      anisotropy: this.anisotropy,
    });
    this.targets.push(target);

    const material = this.materialFor(spec.kind);
    const [a = '#000000', b = a, c = b, d = c] = spec.colors ?? [];
    const u = material.uniforms;
    u.uA.value.copy(rawColor(a));
    u.uB.value.copy(rawColor(b));
    u.uC.value.copy(rawColor(c));
    u.uD.value.copy(rawColor(d));
    u.uP.value.fromArray(spec.params ?? [1, 1, 1, 1]);
    u.uSeed.value = spec.seed ?? 0;
    if (spec.kind === 'earth' || spec.kind === 'earthsky') {
      this.mask ??= createEarthMask();
      u.uMask.value = this.mask;
    }
    this.quad.material = material;

    const previous = this.renderer.getRenderTarget();
    this.renderer.setRenderTarget(target);
    this.renderer.render(this.scene, this.camera);
    this.renderer.setRenderTarget(previous);
    return target.texture;
  }

  materialFor(kind) {
    let material = this.materials.get(kind);
    if (!material) {
      material = new THREE.ShaderMaterial({
        vertexShader: VERTEX,
        fragmentShader: fragmentFor(kind),
        depthTest: false,
        depthWrite: false,
        blending: THREE.NoBlending,
        toneMapped: false,
        uniforms: {
          uSeed: { value: 0 },
          uA: { value: new THREE.Vector3() },
          uB: { value: new THREE.Vector3() },
          uC: { value: new THREE.Vector3() },
          uD: { value: new THREE.Vector3() },
          uP: { value: new THREE.Vector4() },
          uMask: { value: null },
        },
      });
      this.materials.set(kind, material);
    }
    return material;
  }

  dispose() {
    this.queue.length = 0;
    this.cache.clear();
    for (const target of this.targets) target.dispose();
    for (const material of this.materials.values()) material.dispose();
    this.quad.geometry.dispose();
    this.mask?.dispose();
  }
}
