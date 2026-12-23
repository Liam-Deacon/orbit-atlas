// The surfaces a globe can wear: painted by the baker, or a published map image.

import * as THREE from 'three';
import { solidTexture } from '../surfaces.js';
import { TIMELAPSE_SURFACES } from './surfaces.js';

/** Loads one of the PALEOMAP images that ship with the app. Browser only. */
function loadMapImage(ma, done) {
  const url = `${import.meta.env.BASE_URL}earth-maps/${String(ma).padStart(3, '0')}.webp`;
  new THREE.TextureLoader().load(url, (texture) => {
    texture.wrapS = THREE.RepeatWrapping;
    texture.anisotropy = 4;
    done(texture);
  }, undefined, () => done(null));
}

/** skins: { surface: bakerSpec } or { map: ageInMillionsOfYears }. */
export function createSkins(ctx, skins, priority) {
  const loadMap = ctx.loadMap ?? loadMapImage;
  return skins.map(({ surface, map }) => {
    const slot = { map: map ?? null, failed: false, texture: solidTexture(surface?.colors[0] ?? '#2f5f86') };
    if (surface) {
      // Shared surfaces keep their size, so the atlas and the time-lapse paint them once.
      const own = surface.kind in TIMELAPSE_SURFACES;
      ctx.baker.request(own && ctx.low ? { ...surface, size: 1024 } : surface, (texture) => { slot.texture = texture; }, priority);
    } else {
      loadMap(map, (texture) => {
        if (texture) slot.texture = texture;
        else slot.failed = true;
      });
    }
    return slot;
  });
}

/** Read every frame, so a surface that finishes late simply appears. */
export function applyMap(material, from, to, blend) {
  material.uniforms.mapA.value = from.texture;
  material.uniforms.mapB.value = to.texture;
  material.uniforms.blend.value = blend;
}
