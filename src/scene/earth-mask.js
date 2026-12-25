// The painted world map for the globe, from the outline in ../data/earth-outline.js.
// Red = land, green = dry regions, blue = mountains. The surface shader then
// roughens the coastlines, so this only needs to be recognizable.

import * as THREE from 'three';
import { LAND } from '../data/earth-outline.js';

// longitude, latitude, radius in degrees, strength
const DRY = [
  [-5, 24, 17, 1], [12, 24, 17, 1], [27, 24, 15, 1], [46, 23, 14, 1], [59, 32, 13, 0.9], [70, 29, 8, 0.7],
  [65, 43, 14, 0.7], [84, 39, 13, 0.95], [104, 42, 12, 0.8], [123, -24, 14, 1], [136, -26, 13, 1],
  [21, -24, 10, 0.8], [-112, 34, 12, 0.75], [-104, 27, 8, 0.6], [-69, -23, 8, 0.8], [-68, -44, 8, 0.6], [46, 8, 8, 0.6],
];

const MOUNTAINS = [
  [[-150, 62], [-134, 59], [-122, 51], [-114, 45], [-107, 38], [-105, 29], [-99, 19]],
  [[-74, 9], [-78, 0], [-75, -11], [-68, -18], [-70, -30], [-72, -45]],
  [[71, 37], [78, 33], [86, 29], [95, 29], [101, 28]],
  [[78, 42], [90, 47], [100, 50]],
  [[-1, 43], [8, 46], [15, 47], [24, 46]],
  [[43, 42], [48, 34], [55, 29]],
  [[38, 8], [36, -3], [30, -12], [29, -29]],
  [[8, 60], [15, 67]],
  [[146, -20], [151, -30], [147, -37]],
  [[60, 52], [60, 66]],
];

export function createEarthMask(width = 1024) {
  const height = width / 2;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const x = (lon) => ((lon + 180) / 360) * width;
  const y = (lat) => ((90 - lat) / 180) * height;

  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#f00';
  for (const shape of LAND) {
    ctx.beginPath();
    shape.forEach(([lon, lat], i) => (i ? ctx.lineTo(x(lon), y(lat)) : ctx.moveTo(x(lon), y(lat))));
    ctx.closePath();
    ctx.fill();
  }

  ctx.globalCompositeOperation = 'lighter';
  for (const [lon, lat, size, strength] of DRY) {
    const radius = (size / 360) * width;
    const glow = ctx.createRadialGradient(x(lon), y(lat), 0, x(lon), y(lat), radius);
    glow.addColorStop(0, `rgba(0,255,0,${strength})`);
    glow.addColorStop(0.55, `rgba(0,255,0,${strength * 0.7})`);
    glow.addColorStop(1, 'rgba(0,255,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x(lon) - radius, y(lat) - radius, radius * 2, radius * 2);
  }
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const [size, alpha] of [[7, 0.22], [4, 0.3], [1.8, 0.4]]) {
    ctx.strokeStyle = `rgba(0,0,255,${alpha})`;
    ctx.lineWidth = (size / 360) * width;
    for (const line of MOUNTAINS) {
      ctx.beginPath();
      line.forEach(([lon, lat], i) => (i ? ctx.lineTo(x(lon), y(lat)) : ctx.moveTo(x(lon), y(lat))));
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  return texture;
}
