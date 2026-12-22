import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { MISSION_PHOTOS } from '../src/data/mission-photos.js';

test('all eight planet entries have credited, locally served mission images', async () => {
  for (const id of ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']) {
    assert.ok(MISSION_PHOTOS[id], id);
  }
  for (const [id, photo] of Object.entries(MISSION_PHOTOS)) {
    assert.match(photo.file, /^photos\/[a-z-]+\.webp$/, id);
    const bytes = await readFile(new URL('../public/' + photo.file, import.meta.url));
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', id);
    assert.ok(bytes.length < 300_000, id + ' asset should stay reasonably small');
    assert.equal(new URL(photo.source).host, 'science.nasa.gov', id);
    for (const key of ['type', 'alt', 'caption', 'credit']) assert.ok(photo[key].length > 5, id + ' ' + key);
  }
});
