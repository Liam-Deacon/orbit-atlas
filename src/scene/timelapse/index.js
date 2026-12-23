// Stage builders for the engine. The names match `stage` in src/data/timelapse.js.

import { createEarthLapse } from './earth.js';
import { createMoonLapse } from './moon.js';
import { createSolarLapse } from './solar.js';

export const TIMELAPSE_BUILDERS = { lapseSolar: createSolarLapse, lapseEarth: createEarthLapse, lapseMoon: createMoonLapse };
