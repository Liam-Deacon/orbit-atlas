// Every Dynamic Earth article, in the order the subjects are listed. Loads on demand.

import { EARTH_TOPICS } from './manifest.js';
import { GROUND_ARTICLES } from './articles-ground.js';
import { AIR_ARTICLES } from './articles-air.js';
import { WATER_ARTICLES } from './articles-water.js';

const written = new Map([...GROUND_ARTICLES, ...AIR_ARTICLES, ...WATER_ARTICLES].map((article) => [article.id, article]));

export const EARTH_ARTICLES = EARTH_TOPICS.map(({ id }) => {
  const article = written.get(id);
  if (!article) throw new Error(`Dynamic Earth has no article for ${id}`);
  return article;
});

export const earthArticle = (id) => written.get(id) || null;
