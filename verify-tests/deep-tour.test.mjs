import test from 'node:test';
import assert from 'node:assert/strict';
import { PerspectiveCamera, Texture } from 'three';
import { createDeepStage } from '../src/scene/deep-stage.js';
import { LabelLayer } from '../src/scene/labels.js';
import { DOCK, entriesIn, neighborOf } from '../src/data/catalog.js';

test('deep-space dock and next/previous follow the same real destinations', () => {
  assert.deepEqual(DOCK.deep, entriesIn('deep', { includeHypothetical: false }).filter(entry => !entry.atlasOnly).map(({id}) => id));
  assert.equal(neighborOf('andromeda', 1).id, 'whirlpool');
  assert.equal(neighborOf('whirlpool', -1).id, 'andromeda');
  assert.ok(!DOCK.deep.includes('wormhole'));
});

test('Whirlpool does not intercept taps near the Milky Way and Proxima', () => {
  const texture = new Texture();
  const stage = createDeepStage({ low: true, sprites: {glow: texture, beams: texture, puff: texture}, baker: {request() {}}, shared: {
    time: {value: 0}, pixelRatio: {value: 1}, pointScale: {value: 900},
  }});
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    const a = width / height, camera = new PerspectiveCamera(46, a, 0.08, 7000);
    const { position, azimuth, elevation, focusDistance } = stage.overview;
    const distance = focusDistance * (a < 1 ? Math.min(1.5, Math.max(1, 0.62 / a)) : 1);
    const r = Math.PI / 180, flat = Math.cos(elevation * r) * distance;
    camera.position.set(Math.cos(azimuth * r) * flat, Math.sin(elevation * r) * distance, -Math.sin(azimuth * r) * flat).add(position);
    camera.lookAt(position);
    camera.updateMatrixWorld();
    const layer = new LabelLayer(null, {});
    layer.items = [...stage.bodies.values()].map(body => ({
      body, node: {style: {}, classList: {toggle(){}}}, width: 75, shown: false,
    }));
    layer.update({camera, width, height, focus: null, wide: true, top: 0, bottom: 0, right: 0});
    for (const id of ['milky-way', 'proxima-centauri', 'proxima-b']) {
      const hit = layer.spots.find(spot => spot.id === id);
      assert.ok(hit, id + ' is projected');
      assert.notEqual(layer.pick(hit.x, hit.y), 'whirlpool', id + ' at ' + width + '×' + height);
    }
  }
});
