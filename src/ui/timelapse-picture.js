// Pictures for time-lapse stages, shared by the information card and the 2D view.

import { EARTH_SCENES } from '../art/earth-scenes.js';
import { STORY_SCENES } from '../art/story-scenes.js';
import { LAPSE_SCENES } from '../art/timelapse-scenes.js';
import { kit } from '../art/kit.js';
import { el } from './dom.js';

export const SCENE_TABLES = { earth: EARTH_SCENES, story: STORY_SCENES, lapse: LAPSE_SCENES };

/** `place` keeps the ids inside each SVG unique when one scene is shown twice. */
export function drawScene({ art, id, alt }, place) {
  const k = kit(`lapse-${place}-${id}`);
  const pane = el('div', { class: 'lapse-picture' });
  pane.innerHTML = k.wrap(SCENE_TABLES[art][id](k), { alt });
  return pane;
}
