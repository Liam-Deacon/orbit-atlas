// Builds the place finder's list and its filters. Pure data, so tests can run it.
import { CATALOG, REGIONS, getEntry, groupsIn } from '../data/catalog.js';
import { isSmallBody } from '../data/small-bodies.js';
import { STORIES } from '../data/stories.js';

const HINTS = {
  'milky-way': ['Milky Way Galaxy'], andromeda: ['M31', 'NGC 224'], whirlpool: ['M51', 'NGC 5194'],
  'orion-nebula': ['M42', 'NGC 1976'], 'proxima-centauri': ['Alpha Centauri C'], polaris: ['North Star', 'Pole Star'],
  moon: ['Luna', 'Earth Moon'], sun: ['Sol'], 'sagittarius-a-star': ['Sgr A*', 'Sgr A'],
};

const about = (entry, topic) => entry.topics?.includes(topic);
export const PLACE_FILTERS = Object.freeze([
  { id: 'all', label: 'All', test: () => true },
  { id: 'solar', label: 'Solar System', test: (entry) => entry.region === 'solar' },
  { id: 'asteroids', label: 'Asteroids', test: (entry) => entry.group === 'asteroid' || [entry.id, entry.parent].includes('asteroid-belt') || about(entry, 'asteroids') },
  { id: 'comets', label: 'Comets & visitors', test: (entry) => entry.group === 'comet' || entry.group === 'interstellar' || about(entry, 'comets') },
  { id: 'deep', label: 'Deep Space', test: (entry) => entry.region === 'deep' },
  { id: 'learn', label: 'Guides', test: (entry) => entry.region === 'learn' },
]);

/** A finder row for an object that opens as an encyclopedia article. */
export function articleRow(entry, category) {
  const row = { id: entry.id, name: entry.name, kind: entry.kind ?? 'Encyclopedia topic', aliases: entry.aliases ?? [], region: entry.region ?? 'deep', category, groupName: entry.groupName ?? (entry.group === 'nebula' ? 'Nebulae' : undefined) };
  // Catalog objects keep their own heading. Other articles are filed by category.
  if (entry.atlasOnly) Object.assign(row, { group: entry.group, parent: entry.parent });
  if (isSmallBody(entry)) Object.assign(row, { swatch: entry.swatch, shape: entry.shape });
  return row;
}

export const journeyRows = (journeys) => Object.entries(journeys).map(([id, mission]) => ({
  id, name: mission.name, kind: 'Mission story', aliases: mission.aliases ?? [], topics: mission.topics, region: 'learn', category: 'journeys', groupName: 'Space missions',
}));

export function placeIndex(searchExtras = []) {
  const names = Object.fromEntries(Object.keys(REGIONS).map((region) => [region, Object.fromEntries(groupsIn(region).map(({ id, name }) => [id, name]))]));
  const catalog = CATALOG.map((entry) => ({
    ...entry,
    type: 'place',
    groupName: names[entry.region]?.[entry.group] ?? REGIONS[entry.region]?.name,
    parentName: getEntry(entry.parent)?.name,
    aliases: [...(Array.isArray(entry.aliases) ? entry.aliases : []), ...(HINTS[entry.id] ?? [])],
    category: undefined, // Catalog-only items go through visitObject, which knows their article route.
  })).filter((entry) => !entry.atlasOnly || !searchExtras.some((extra) => extra.id === entry.id));
  const stories = STORIES.map((story) => ({ ...story, type: 'story', kind: 'Interactive story', groupName: 'Stories', region: 'learn' }));
  const guides = searchExtras.map((entry) => {
    const region = entry.region ?? (entry.category === 'galaxies' || entry.category === 'stars' ? 'deep' : 'learn');
    return {
      ...entry,
      type: 'article',
      region,
      groupName: entry.groupName ?? names[region]?.[entry.group] ?? ({ galaxies: 'Galaxies', stars: 'Stars', 'star-types': 'Star types' }[entry.category] || 'Guides'),
      parentName: getEntry(entry.parent)?.name,
      aliases: [...(Array.isArray(entry.aliases) ? entry.aliases : []), ...(HINTS[entry.id] ?? [])],
    };
  });
  const ids = new Set();
  return [...catalog, ...stories, ...guides].filter((entry) => {
    // IDs may have independent routes (e.g. a Moon formation story and guide).
    const key = `${entry.type}:${entry.category ?? ''}:${entry.id}`;
    if (ids.has(key)) return false;
    ids.add(key);
    return true;
  });
}
