// How each solar system body is drawn. Pure data, shared by the scene and the tests.
//
// radius, a      scene units, NOT to scale. Order from the Sun is preserved.
// period         real orbital period in Earth days (representative values).
// phase          fixed, invented starting point in turns. Not today's sky.
// spin           real sidereal rotation in Earth days, about the axis set by tilt.
//                Negative is clockwise about that axis (Venus). Uranus and Pluto are
//                tipped past 90°, which already makes them backward: keep them positive.
// tilt           axial tilt in degrees. Representative only for the smallest worlds.
// locked         turns once per orbit, about the axis of that orbit. Needs no spin.

// The Sun turns at different speeds; this is the usual reference rate near 26° latitude.
export const SUN = Object.freeze({ radius: 5, spin: 25.38 });

export const SOLAR_BODIES = [
  {
    id: 'mercury', radius: 0.72, a: 10, e: 0.14, inclination: 5, node: 48, peri: 29, period: 87.97, phase: 0.5, spin: 58.646, tilt: 0,
    surface: { kind: 'rock', colors: ['#5d544d', '#a99c8d', '#cdbfae'], params: [2.2, 5.5, 1, 0.22], seed: 3 },
    bump: 0.07,
  },
  {
    id: 'venus', radius: 1.5, a: 15, e: 0.007, inclination: 2, period: 224.7, phase: 0.055, spin: -243.02, tilt: 3,
    surface: { kind: 'venus', colors: ['#b9803c', '#f0d6a0', '#fff1cf'], seed: 5 },
    atmosphere: { color: '#ffd99a', size: 1.12, strength: 0.75 },
  },
  {
    id: 'earth', radius: 1.6, a: 23, e: 0.017, inclination: 0, period: 365.256, phase: 0, spin: 0.99727, tilt: 23.4,
    surface: { kind: 'earth', size: 2048, seed: 0, colors: ['#1d5fa8', '#3b7d46', '#ffffff'] },
    bump: 0.05,
    atmosphere: { color: '#58aaff', size: 1.2, strength: 1.25 },
  },
  {
    id: 'moon', parent: 'earth', radius: 0.45, a: 4.2, e: 0.03, inclination: 5.1, period: 27.3217, phase: 0.125, locked: true,
    surface: { kind: 'moon', colors: ['#6f6d6b', '#bdb9b2', '#e8e4dc'], seed: 1 },
    bump: 0.06,
  },
  {
    id: 'mars', radius: 1, a: 31, e: 0.05, inclination: 1.9, peri: 60, period: 686.98, phase: 0.42, spin: 1.02596, tilt: 25.2,
    surface: { kind: 'mars', colors: ['#a5492a', '#d98d58', '#5a3428'], seed: 7 },
    bump: 0.06,
    atmosphere: { color: '#ffa877', size: 1.09, strength: 0.4 },
  },
  {
    id: 'ceres', radius: 0.5, a: 38.5, e: 0.06, inclination: 9, node: 80, period: 1680, phase: 0.35, spin: 0.37809, tilt: 4,
    surface: { kind: 'rock', colors: ['#4b4a4b', '#7f7b78', '#a39f9b'], params: [2, 5, 1, 0.5], seed: 11, size: 512 },
    bump: 0.07, minor: true,
  },
  {
    id: 'jupiter', radius: 4.6, a: 58, e: 0.03, inclination: 1.3, period: 4332.6, phase: 0.2, spin: 0.41354, tilt: 3.1,
    surface: { kind: 'gas', colors: ['#f0dfc2', '#b5713f', '#fff6e6', '#8f8880'], params: [1, 1, 1, 1], seed: 2 },
    atmosphere: { color: '#ffcf9a', size: 1.05, strength: 0.45 },
  },
  {
    id: 'io', parent: 'jupiter', radius: 0.52, a: 7.2, period: 1.769, phase: 0.62, inclination: 3.1, locked: true,
    surface: { kind: 'io', colors: ['#e2c33f', '#f7eda0', '#c2571e'], seed: 4, size: 512 },
  },
  {
    id: 'europa', parent: 'jupiter', radius: 0.46, a: 8.8, period: 3.551, phase: 0.95, inclination: 3.1, locked: true,
    surface: { kind: 'europa', colors: ['#d8cfc0', '#f7f3ea', '#8a4a2c'], seed: 6, size: 1024 },
    bump: 0.025,
  },
  {
    id: 'ganymede', parent: 'jupiter', radius: 0.88, a: 11, period: 7.155, phase: 0.3, inclination: 3.1, locked: true,
    surface: { kind: 'ganymede', colors: ['#5f5549', '#b8ab98', '#efe9dd'], seed: 8, size: 1024 },
    bump: 0.04,
  },
  {
    id: 'callisto', parent: 'jupiter', radius: 0.68, a: 13.6, period: 16.69, phase: 0.75, inclination: 3.1, locked: true,
    surface: { kind: 'rock', colors: ['#3d3631', '#75685a', '#d9cfc0'], params: [2.6, 7, 0.9, 0.6], seed: 14, size: 512 },
    bump: 0.06,
  },
  {
    id: 'saturn', radius: 3.9, a: 92, e: 0.03, inclination: 2.5, period: 10759, phase: 0.306, spin: 0.444, tilt: 26.7,
    surface: { kind: 'gas', colors: ['#ecd9a8', '#c79f62', '#fbf1d2', '#a8946b'], params: [0.55, 0.35, 0, 0.8], seed: 9 },
    atmosphere: { color: '#ffe2a8', size: 1.05, strength: 0.4 },
    ring: { inner: 1.24, outer: 2.27, colors: ['#8d7656', '#f3e2bd'] },
  },
  {
    id: 'enceladus', parent: 'saturn', radius: 0.36, a: 10.3, period: 1.37, phase: 0.5, inclination: 26.7, locked: true,
    surface: { kind: 'enceladus', colors: ['#dfe9f0', '#ffffff', '#6db3d6'], seed: 10, size: 512 },
    bump: 0.03,
  },
  {
    id: 'titan', parent: 'saturn', radius: 0.78, a: 13.4, period: 15.945, phase: 0.86, inclination: 26.7, locked: true,
    surface: { kind: 'venus', colors: ['#b9731f', '#e0a23f', '#f0bd62'], seed: 12, size: 512 },
    atmosphere: { color: '#ffb14d', size: 1.18, strength: 0.8 },
  },
  {
    id: 'uranus', radius: 2.6, a: 116, e: 0.03, inclination: 0.8, period: 30687, phase: 0.42, spin: 0.71833, tilt: 97.8,
    surface: { kind: 'icegiant', colors: ['#8fd6dc', '#c3f0f0', '#e9ffff'], params: [0.45, 0, 0.1, 0], seed: 13 },
    atmosphere: { color: '#a8f3ff', size: 1.07, strength: 0.6 },
    thinRing: { inner: 1.92, outer: 1.98, color: '#a9c4cc' },
  },
  {
    id: 'neptune', radius: 2.5, a: 132, e: 0.01, inclination: 1.8, period: 60190, phase: 0.265, spin: 0.67125, tilt: 28.3,
    surface: { kind: 'icegiant', colors: ['#2a5fc4', '#4f97ea', '#e6f4ff'], params: [1, 1, 1, 0], seed: 15 },
    atmosphere: { color: '#69a8ff', size: 1.08, strength: 0.75 },
  },
  {
    id: 'triton', parent: 'neptune', radius: 0.46, a: 5, period: 5.877, phase: 0.1, inclination: 157, locked: true,
    surface: { kind: 'triton', colors: ['#b7a49b', '#efdcd2', '#7a6e6c'], seed: 16, size: 512 },
    bump: 0.03,
  },
  {
    id: 'pluto', radius: 0.62, a: 148, e: 0.17, inclination: 17, node: 110, peri: 113, period: 90560, phase: 0.28, spin: 6.3872, tilt: 123,
    surface: { kind: 'pluto', colors: ['#7a5138', '#c9a988', '#f6ead8'], seed: 17 },
    bump: 0.04, minor: true,
    atmosphere: { color: '#9cc4ff', size: 1.1, strength: 0.25 },
  },
  {
    id: 'haumea', radius: 0.56, a: 154, e: 0.1, inclination: 20, node: 121, peri: 239, period: 103500, phase: 0.6, spin: 0.16315, tilt: 20,
    stretch: [1.55, 0.78, 1.12],
    surface: { kind: 'rock', colors: ['#b9bcc4', '#eceff5', '#c08a7c'], params: [1.6, 5, 0.5, 0.1], seed: 18, size: 512 },
    bump: 0.03, minor: true,
    thinRing: { inner: 2.2, outer: 2.32, color: '#d5dbe8' },
  },
  {
    id: 'makemake', radius: 0.52, a: 161, e: 0.1, inclination: 20, node: 79, peri: 295, period: 111800, phase: 0.1, spin: 0.9375, tilt: 10,
    surface: { kind: 'rock', colors: ['#93573f', '#cf9271', '#f0cdb0'], params: [1.8, 5, 0.45, 0.15], seed: 19, size: 512 },
    bump: 0.03, minor: true,
  },
  {
    id: 'eris', radius: 0.62, a: 184, e: 0.12, inclination: 32, node: 36, peri: 151, period: 204200, phase: 0.45, spin: 15.786, tilt: 15,
    surface: { kind: 'rock', colors: ['#c4c4c8', '#f5f5f8', '#dcd7d0'], params: [2, 6, 0.4, 0.15], seed: 20, size: 512 },
    bump: 0.03, minor: true,
  },
  // Sedna uses a representative period. The display compresses both distances
  // and eccentricity; orientation and the surface are also schematic. Its spin of
  // about 10 hours is inferred from small changes in brightness.
  {
    id: 'sedna', radius: 0.47, a: 710, e: 0.71, inclination: 12, node: 144, peri: 311,
    period: 4630000, phase: 0.008, spin: 0.428, tilt: 0, minor: true,
    surface: { kind: 'rock', colors: ['#573232', '#a86255', '#cf957c'], params: [2, 4, 0.7, 0.16], seed: 25, size: 512 },
  },
];

export const REGIONS_3D = Object.freeze({
  asteroidBelt: { inner: 35.6, outer: 40.6, thickness: 1.5 },
  kuiperBelt: { inner: 142, outer: 172, thickness: 9 },
  oortCloud: { inner: 275, outer: 335 },
});

export function getBody(id) {
  return SOLAR_BODIES.find((body) => body.id === id) ?? null;
}
