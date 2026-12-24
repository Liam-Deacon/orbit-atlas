// Chapter material is derived from the same cited encyclopedia sections as Ask the Atlas.
// Never pad short entries or silently read Science-only material to younger listeners.
import { CATALOG, contentFor } from './catalog.js';
import { AUDIO_TOUR_SCRIPTS } from './audio-tour-scripts.js';
import { TOPIC_TOURS } from './audio-tour-topics.js';
import { buildGuideContent } from './guide-index.js';

const levels = ['little', 'junior', 'teen', 'science'];
const profiles = {
  little: { pace: 0.88, pitch: 1.08, wordsPerMinute: 116 },
  junior: { pace: 0.97, pitch: 1.02, wordsPerMinute: 126 },
  teen: { pace: 1, pitch: 1, wordsPerMinute: 130 },
  science: { pace: 0.98, pitch: 0.98, wordsPerMinute: 127 },
};
const chapterNames = {
  overview: 'Meet this place', history: 'Its history', evidence: 'How we know', model: 'What scientists think',
  open: 'What we still wonder', fact: 'By the numbers', wow: 'Curiosities', finding: 'What missions found',
  composition: 'Inside this world', safety: 'Close encounters',
};
let material;
import { wordCount } from './audio-tour-utils.js';
export { wordCount } from './audio-tour-utils.js';
const punctuate = (s) => /[.!?…]$/.test(s.trim()) ? s.trim() : s.trim() + '.';
const canonical = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

export function audioTour(entry, level) {
  const at = Math.max(0, levels.indexOf(level));
  const profile = profiles[levels[at]];
  const authored = AUDIO_TOUR_SCRIPTS[entry.id]?.[level];
  if (authored) {
    const chapters = authored.map(c => ({ ...c, words: wordCount(c.text) }));
    const words = chapters.reduce((n,c)=>n+c.words,0);
    return { id: entry.id + ':' + level, name: entry.name, level, profile, chapters, words, authored: true, estimatedSeconds: Math.round(words*60/profile.wordsPerMinute) };
  }
  material ??= buildGuideContent();
  const groups = new Map();
  const seen = new Set();
  let total = 0;
  function add(title, text, sources) {
    if (!text || !sources?.length) return;
    const key = canonical(text);
    if (seen.has(key)) return;
    const count = wordCount(text);
    if (!count || (total + count > 1100 && total >= 650)) return;
    seen.add(key); total += count;
    let group = groups.get(title);
    if (!group) groups.set(title, group = { title, paragraphs: [], sources: new Map() });
    if (group.paragraphs.join(' ').length + text.length > 3400 && group.paragraphs.length) {
      const baseTitle = title;
      let number = 2;
      while (groups.has(baseTitle + ' (' + number + ')') && groups.get(baseTitle + ' (' + number + ')').paragraphs.join(' ').length + text.length > 3400) number++;
      title = baseTitle + ' (' + number + ')';
      group = groups.get(title);
      if (!group) groups.set(title, group = { title, paragraphs: [], sources: new Map() });
    }
    group.paragraphs.push(punctuate(text));
    for (const source of sources) group.sources.set(source.url, source);
  }
  const base = contentFor(entry, level);
  add('Meet this place', base.text, entry.sources);
  add('Curiosities', base.wow, entry.sources);
  // Age-appropriate sections only: never fall forward into a harder tier.
  const direct = material.sections.filter((s) => s.topic === entry.id);
  const related = material.sections.filter((s) => s.topic !== entry.id && s.about.includes(entry.id));
  for (const section of [...direct, ...related]) {
    if (section.only === 'science' && level !== 'science') continue;
    const text = section.text.all || levels.slice(0, at+1).reverse().map((tier) => section.text[tier]).find(Boolean);
    if (!text || (section.field === 'fact' && at === 0)) continue;
    const lead = section.lead || section.heading;
    const title = chapterNames[section.field] ?? section.heading;
    const excerpt = (section.field === 'fact' && wordCount(text) < 12) ? lead + ': ' + text : text;
    add(title, excerpt + (section.mustSay && section.note ? ' ' + section.note : ''), section.sources);
  }
  // Keep the chapters in a sensible narrative order. Only titles with real content appear.
  const chapters = [...groups.values()].map(({ title, paragraphs, sources }) => {
    const text = paragraphs.join(' ');
    return { title, text, words: wordCount(text), sources: [...sources.values()] };
  });
  return { id: entry.id + ':' + level, name: entry.name, level, profile, chapters, authored: false,
    words: chapters.reduce((n,c)=>n+c.words,0),
    estimatedSeconds: Math.round(chapters.reduce((n,c)=>n+c.words,0) * 60 / profile.wordsPerMinute) };
}
export function tourCoverage() {
  return CATALOG.flatMap(entry => levels.map(level => {
    const { id, estimatedSeconds, words, authored } = audioTour(entry, level);
    return { id, estimatedSeconds, words, authored };
  }));
}

/** A distinct journey from an object tour; absent age tiers are not substituted. */
export function topicAudioTour(topic, level) {
  const item = TOPIC_TOURS[topic];
  const authored = item?.scripts[level];
  if (!authored) return null;
  const profile = profiles[level];
  const chapters = authored.map(c=>({...c,words:wordCount(c.text)}));
  const words = chapters.reduce((n,c)=>n+c.words,0);
  return {id:'topic-'+topic+':'+level,name:item.name,level,profile,chapters,words,authored:true,estimatedSeconds:Math.round(words*60/profile.wordsPerMinute)};
}
