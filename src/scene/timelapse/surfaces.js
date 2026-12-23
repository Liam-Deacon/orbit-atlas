// Extra painted surfaces for the time-lapses. Same rules as ../surfaces.js: each
// body of GLSL returns color in RGB and height in A, and is painted only once.

export const TIMELAPSE_SURFACES = {
  // An invented ancient Earth. Coasts come from noise, never from a map.
  // uA deep sea, uB land, uC shallow sea, uD second land color
  // uP: land bias, plant cover, shallow sea strength, unused
  paleo: /* glsl */ `
    float fine = fbm(p * 15.0 + 13.0, 5);
    float h = fbm(p * 1.7 + uSeed, 6) + uP.x - 0.5125 + (fine - 0.5) * 0.035;
    float land = smoothstep(-0.004, 0.008, h);
    float shelf = smoothstep(-0.09, 0.0, h);
    vec3 sea = mix(uA, uC, shelf * uP.z) * (0.92 + fbm(p * 3.0 + 90.0, 4) * 0.16);
    vec3 ground = mix(uB, uD, smoothstep(0.35, 0.65, fine));
    float wet = smoothstep(0.42, 0.6, fbm(p * 4.0 + 31.0, 5) + (0.5 - abs(p.y)) * 0.2);
    float low = 1.0 - smoothstep(0.02, 0.16, h);
    vec3 plants = mix(vec3(0.16, 0.36, 0.14), vec3(0.36, 0.46, 0.20), fine);
    ground = mix(ground, plants, clamp(wet * uP.y * (0.55 + low * 0.6), 0.0, 1.0));
    ground = mix(ground, ground * 0.72 + 0.05, smoothstep(0.1, 0.26, h));
    vec3 col = mix(sea, ground, land);
    return vec4(col, land * clamp(0.35 + h * 1.6 + (fine - 0.5) * 0.2, 0.0, 1.0));
  `,

  // The Moon before its present face. The low places match the maria painted by
  // the "moon" surface, so basins, lava and today's dark plains line up.
  // uA cooled lava, uB highlands, uC fresh bright rock, uD glowing lava
  // uP: lava fill, crater cover, basin depth, share still glowing
  moonpast: /* glsl */ `
    float w = (fbm(p * 5.0 + 3.0, 5) - 0.5) * 0.34;
    float low = 0.0;
    low = max(low, spot(p, place(33.0, -16.0), 0.33, w));
    low = max(low, spot(p, place(27.0, 18.0), 0.2, w));
    low = max(low, spot(p, place(8.0, 31.0), 0.25, w));
    low = max(low, spot(p, place(17.0, 59.0), 0.13, w * 0.5));
    low = max(low, spot(p, place(14.0, -53.0), 0.36, w));
    low = max(low, spot(p, place(-20.0, -17.0), 0.2, w));
    low = max(low, spot(p, place(-24.0, -39.0), 0.12, w * 0.6));
    low = max(low, spot(p, place(-8.0, 51.0), 0.18, w));
    low = max(low, spot(p, place(-15.0, 35.0), 0.1, w * 0.6));
    float farBasin = spot(p, place(-53.0, -169.0), 0.62, w * 0.6);
    float flood = low * uP.x;
    vec2 c1 = craters(p, 6.0, 0.5 * uP.y);
    vec2 c2 = craters(p + 3.1, 14.0, 0.6 * uP.y);
    vec2 c3 = craters(p + 7.7, 32.0, 0.6 * uP.y);
    float cr = (c1.x * 0.5 + c2.x * 0.34 + c3.x * 0.2) * (1.0 - flood * 0.7);
    float n = fbm(p * 4.0 + 8.0, 6);
    vec3 col = mix(uB, uC, smoothstep(0.4, 0.7, n) * 0.6);
    // Basins: darker dug-out floors inside a brighter rim, before any lava.
    col *= 1.0 - (low * 0.24 + farBasin * 0.12) * uP.z;
    col = mix(col, uC, low * (1.0 - low) * 4.0 * 0.4 * uP.z);
    vec3 hot = mix(uD, vec3(1.0, 0.84, 0.46), smoothstep(0.55, 0.72, n));
    col = mix(col, mix(uA * (0.72 + n * 0.45), hot, uP.w), flood * 0.88);
    // Before the lava plains, a young crust still shows glowing seams.
    float seam = 1.0 - smoothstep(0.0, 0.04, abs(fbm(p * 6.0 + 40.0, 5) - 0.5));
    col = mix(col, uD, seam * uP.w * (1.0 - uP.x));
    col *= 1.0 + cr * 0.34;
    float height = 0.5 + (n - 0.5) * 0.3 * (1.0 - flood) + cr * 0.42;
    return vec4(col, height - low * uP.z * (1.0 - uP.x) * 0.2 - farBasin * uP.z * 0.12);
  `,
};
