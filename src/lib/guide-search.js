// Ask the Atlas: deterministic question answering over sections of the atlas.
// It never writes an answer. It finds sections, copies sentences out of them word
// for word, and says so when nothing fits. No DOM, network, clock or randomness.

import { searchText } from './place-search.js';

export const MAX_QUESTION = 300;
const TIERS = ['little', 'junior', 'teen', 'science'];
const QUOTES = { little: 2, junior: 3, teen: 3, science: 4 };
const QUOTE_LENGTH = { little: 260, junior: 380, teen: 540, science: 620 };
const MAX_SHOWN = 40;
const STATUS = { strong: 'Strong evidence', leading: 'Leading idea', open: 'Still a mystery' };

// ---- Words -----------------------------------------------------------------------

const STOP = new Set(`a about actually all also am an and any are as at be been being but by can could did do does doing done for from get give go got
had has have he her him his how i if in into is it its just know let like many me more most much my need no not now of on one or our out over please really
s say she should show so some something t tell than thank thanks that the their them then there these they thing things think this those to too up us very
want was we well were what whats when where which while who whose why will with would yes you your explain describe learn fact facts information re ve ll d m
am hi hello hey ok okay atlas question answer ask away happen happens happened exist exists compare compared versus vs difference differences
different both find finds found`.split(/\s+/));
// Listed as other names, but far more often ordinary words in a question.
const NOT_NAMES = new Set(['ran', 'runaway', 'a star', 'a type']);

// Different spellings of one word, and pairs people swap freely.
const SAME = {
  biggest: 'largest', big: 'large', bigger: 'larger', colour: 'color', grey: 'gray', centre: 'center', metre: 'meter', kilometre: 'kilometer', vapour: 'vapor', sulphur: 'sulfur',
};

/** Joins simple word endings, so "orbits" and "orbiting" meet. The same rule is used on both sides. */
export function stem(raw) {
  const word = SAME[raw] ?? SAME[raw.replace(/s$/, '')] ?? raw;
  if (word.length < 4 || /\d/.test(word)) return word;
  let out = word;
  if (out.length > 4 && out.endsWith('ies')) out = `${out.slice(0, -3)}y`;
  else if (/(?:ch|sh|x|ss|zz)es$/.test(out)) out = out.slice(0, -2);
  else if (out.endsWith('s') && !/(?:ss|us|is)$/.test(out)) out = out.slice(0, -1);
  const shorter = out.replace(/(?:ing|ed)$/, '');
  if (shorter !== out && shorter.length >= 4) out = shorter;
  if (/([bdgmnprt])\1$/.test(out)) out = out.slice(0, -1);
  return out.length > 4 && out.endsWith('e') ? out.slice(0, -1) : out;
}

const tokens = (value) => searchText(value).split(' ').filter(Boolean);
const useful = (word) => !STOP.has(word) && (word.length > 1 || /\d/.test(word));

/** The words in a text that carry meaning, in the form used for matching. */
export const keyWords = (text) => tokens(text).filter(useful).map(stem);

// Everyday words on the left also find the atlas's words on the right, at half strength.
const SYNONYMS = Object.fromEntries(Object.entries({
  big: 'large huge giant enormous', biggest: 'largest', large: 'big huge giant', largest: 'biggest', small: 'tiny little', smallest: 'tiny',
  hot: 'heat warm', cold: 'freezing frozen', spin: 'turn rotate rotation', rotate: 'spin turn', turn: 'spin rotate',
  air: 'atmosphere', atmosphere: 'air', alien: 'life living habitable', aliens: 'life living habitable', life: 'living habitable',
  die: 'end explode extinct vanished', died: 'extinct extinction vanished', kill: 'extinction extinct', killed: 'extinction extinct died', explode: 'supernova explosion', explodes: 'supernova explosion',
  born: 'form birth began', made: 'formed form', form: 'formed born', begin: 'began start form', start: 'began begin form', started: 'began formed',
  dinosaur: 'dinosaurs', people: 'humans astronauts crew', person: 'humans', ground: 'surface', ice: 'icy', water: 'ocean liquid ice', sea: 'ocean',
  volcano: 'volcanic lava', volcanoes: 'volcanic lava', breathe: 'air atmosphere oxygen', travel: 'journey trip', quickly: 'fast', speed: 'fast', move: 'motion moving',
  dangerous: 'danger', threat: 'danger',
}).map(([word, more]) => [stem(word), more.split(' ').map(stem)]));

// ---- What sort of question is it? ---------------------------------------------------

// `strict` intents name one measurement. Only a section that states it can answer.
// `uses` limits which matched words count as understood, and `prefers` breaks ties.
const factLabel = (pattern) => (section) => (section.field === 'fact' || section.field === 'world') && pattern.test(section.lead);
const inFields = (...fields) => (section) => fields.includes(section.field);
export const INTENTS = [
  { id: 'evidence', test: /\bhow (?:do|did|can|could) (?:we|you|they|people|anyone|scientists|astronomers) (?:really |even )?(?:know|find out|tell|measure|work out)\b|\b(?:evidence|proof|prove|proven)\b|\bare (?:you|we|they|scientists) (?:so )?(?:sure|certain)\b|\bhow (?:sure|certain)\b|\breally true\b/, fits: inFields('evidence') },
  { id: 'open', test: /\b(?:don t|do not|dont|doesn t|can t|cannot) (?:we |scientists |anyone |they |you )?(?:still |yet )?(?:know|explain)\b|\bunknown\b|\bunsolved\b|\bmyster(?:y|ies|ious)\b|\bopen questions?\b|\bstill (?:to find|wonder|unknown)\b|\bnobody knows?\b/, fits: inFields('open') },
  { id: 'moons', strict: true, test: /\bhow many(?: known)? moons\b|\bnumber of moons\b|\b(?:has|have|got) (?:any |a )?moons?\b|\bany moons\b|\bwhat moons\b|\bmoons (?:does|do|of|has|go|orbit)\b|\bsatellites\b/, fits: inFields('moons') },
  { id: 'count', strict: true, test: /\bhow many (?!(?:known )?moons\b|years\b|days\b)|\bnumber of (?!moons\b)/, uses: /^(?:how|many|number|of)$/, fits: (section) => section.field === 'fact' && /^(?:about |around |roughly |over |more than |at least )?[\d,.]+(?: to [\d,.]+)?(?: (?:thousand|million|billion|trillion))?$/i.test(section.text.all ?? '') },
  { id: 'distance', strict: true, test: /\bhow (?:far|close|near)\b|\bdistances?\b|\blightyears? away\b/, fits: factLabel(/distance|light takes|reaches us|closest|farthest/i) },
  { id: 'temperature', strict: true, test: /\bhow (?:hot|cold|warm|cool)\b|\btemperatures?\b/, fits: (section) => section.field === 'fact' && /°C|\d K\b/.test(section.text.all ?? '') },
  { id: 'size', strict: true, test: /\bhow (?:big|large|wide|small|huge|tiny|tall)\b|\b(?:size|diameter|radius|width)\b/, fits: factLabel(/width|diameter|radius|size$|^size|extent/i) },
  // A day has two honest meanings. Sunrise to sunrise comes first in the index and is the
  // everyday one. A question about spinning is answered only by a spin timed against the
  // stars, except where the atlas has just one "Day" for a small world.
  { id: 'spin', strict: true, test: /\bhow (?:long|fast|quickly|slowly)\b.*\b(?:spin|rotat|turn)(?:s|e|es|ing|ning)?\b(?: around)?(?: once)?|\brotation(?:al)? (?:period|speed|rate|time)\b/, uses: /^(?:long|fast|quickly|slowly|takes?|once|one|full|around|spin\w*|rotat\w*|turn\w*|period|speed|rate|time)$/, fits: factLabel(/one spin|one turn|turns once|rotation|^day$/i) },
  { id: 'day', strict: true, test: /\bhow long (?:is|does|are)\b.*\bday\b(?: last)?|\bday (?:last|length)\b|\blength of (?:a|the) day\b/, uses: /^(?:long|day|last|length|takes?|one|full)$/, fits: factLabel(/^day(?:$|, sunrise)|one spin|one turn|turns once|sunrise|^sol\b|rotation/i) },
  { id: 'year', strict: true, test: /\bhow long (?:is|does|are|was)\b.*\b(?:year|orbit|go around|goes around|go round|trip|circle|lap)\b|\b(?:year|orbital period)\b/, uses: /^(?:long|year|orbital|period|orbit|around|round|goes|trip|circle|lap|takes?|one|once|full)$/, fits: factLabel(/^year$|^one lap|trip around|orbit(?:al)? period|partner’s orbit|orbit of/i) },
  { id: 'age', strict: true, test: /\bhow old\b/, prefers: /\b(?:formed|age|old)\b/i, fits: (section, text) => factLabel(/^age$|when it lived|surface age/i)(section) || (['history', 'chapter', 'overview', 'story', 'evidence'].includes(section.field) && /\b(?:million|billion|\d,000) years (?:ago|old)\b/.test(`${section.lead} ${text}`)) },
  { id: 'mass', strict: true, test: /\bhow (?:heavy|massive)\b|\bweighs?\b|\bmass\b/, fits: factLabel(/mass/i) },
  { id: 'gravity', test: /\bgravity\b/, fits: factLabel(/gravity/i), keep: true },
  { id: 'composition', test: /\bmade (?:up )?(?:of|from|out of)\b|\bcomposition\b|\bingredients?\b|\b(?:what s|what is) inside\b|\binside (?:of )?\b|\binterior\b|\blayers\b/, fits: (section) => section.field === 'composition' || factLabel(/^made of|^air$|interior/i)(section) },
  { id: 'history', test: /\bwho\b.*\b(?:discover\w*|found|find|spotted|saw|named|invented|predicted)\b|\bwhen\b.*\b(?:discover\w*|found|spotted|visit\w*|land\w*|launch\w*|named)\b|\bdiscover(?:y|ed|ies)\b|\bhistory of\b/, uses: /^(?:discover\w*|found|find|spotted|saw|named|visit\w*|history)$/, prefers: /\b(?:discovered|found|identified|spotted|catalogued)\b/i, fits: inFields('history', 'event') },
  { id: 'find', test: /\bwhere (?:can|do|should|would) (?:i|we|you) (?:see|look|find|spot)\b|\b(?:tonight|constellation)\b/, fits: factLabel(/where to look|constellation|in our sky|sky pattern/i) },
  { id: 'photo', test: /\b(?:pictures?|photos?|photographs?|images?)\b/, fits: inFields('photo') },
  { id: 'landmark', test: /\b(?:places?|landmarks?|points? of interest) (?:to (?:see|visit|explore)|on|worth)\b/, fits: inFields('landmark') },
  { id: 'why', test: /\bwhy\b|\bhow come\b|\bwhat caused\b/, fits: inFields('why', 'puzzle') },
];

const HELP = /^(?:help|hi|hello|hey|hi there|what can (?:you|i) (?:do|ask)|who are you|what are you|how do(?:es)? (?:you|this) work)\b(?!.*\b(?:planet|star|moon|sun)\b)/;
const MORE = /^(?:(?:please )?(?:tell me |show me |say )?(?:some )?more(?: please| about (?:it|that|this|them))?|go on|keep going|continue|what else|anything else|and then)$/;
const SWITCH = /^(?:and |so |ok |okay )?(?:what|how) about\b|^and\b/;
const ECHO = /^(?:and |but |so )?(?:why|how|when|who|where|how come|how so|why is that|why not|what for)$/;
const POINTS_BACK = /\b(?:it|its|they|them|their|that|this|those|these|he|she)\b|\bthere\b/;
const EXISTS = /\b(?:is|are|was|were|will|could|can) there\b|\bthere (?:is|are|was|were)\b/;
const COMPARE = /\b(?:compare|compared|versus|vs|difference|differences|different|than|both|or)\b/;

// ---- Index -------------------------------------------------------------------------

/** The text a reader at `level` gets, and which reading level it was written for. */
export function textAt(section, level) {
  if (section.text.all) return { text: section.text.all, tier: level };
  const at = Math.max(0, TIERS.indexOf(level));
  for (const tier of [...TIERS.slice(0, at + 1).reverse(), ...TIERS.slice(at + 1)]) {
    if (section.text[tier]) return { text: section.text[tier], tier };
  }
  return { text: '', tier: level };
}

const harder = (tier, level) => TIERS.indexOf(tier) > TIERS.indexOf(level);

function countInto(counts, text, weight) {
  for (const word of tokens(text)) {
    if (!useful(word)) continue;
    const key = stem(word);
    counts.set(key, (counts.get(key) ?? 0) + weight);
  }
}

function indexLevel(content, level) {
  const frequency = new Map();
  let total = 0;
  // A plain statement can exist only in the simpler wording, which suits every older reader too.
  const wordings = content.sections.flatMap((section, order) => {
    const own = textAt(section, level);
    const simpler = TIERS.filter((id) => harder(own.tier, id) && harder(level, id) && section.text[id] && !own.text.includes(section.text[id]));
    return [{ section, order, ...own, simpler: false }, ...simpler.map((id) => ({ section, order, text: section.text[id], tier: id, simpler: true }))];
  });
  const rows = wordings.map(({ section, order, text, tier, simpler }) => {
    const counts = new Map();
    countInto(counts, text, 1);
    const length = [...counts.values()].reduce((sum, count) => sum + count, 0);
    countInto(counts, section.lead, 2.5);
    countInto(counts, section.heading, 2);
    countInto(counts, section.words ?? '', 1);
    countInto(counts, content.topics.get(section.topic).name, 1);
    total += length;
    for (const word of counts.keys()) frequency.set(word, (frequency.get(word) ?? 0) + 1);
    return { section, order, text, tier, simpler, counts, length };
  });
  const size = rows.length;
  return {
    rows,
    average: total / Math.max(1, size),
    idf: (word) => Math.log(1 + (size - (frequency.get(word) ?? 0) + 0.5) / ((frequency.get(word) ?? 0) + 0.5)),
  };
}

const NOT_PLURAL = new Set(['moon', 'sun', 'earth', 'star']);
const singular = (word) => (word.length > 3 && word.endsWith('s') && !/(?:ss|us)$/.test(word) ? word.slice(0, -1) : word);
const plainName = (text) => tokens(text).map(singular).join(' ');

/** Prepares content for searching. Each reading level is indexed the first time it is used. */
export function createGuide(content) {
  const levels = new Map();
  const names = new Map();
  const vocabulary = new Set();
  let longest = 1;
  for (const topic of content.topics.values()) {
    for (const alias of topic.aliases) {
      const parts = tokens(alias);
      const key = parts[0] === 'the' ? parts.slice(1).join(' ') : parts.join(' ');
      if (key.length < 2 || NOT_NAMES.has(key)) continue;
      if (!names.has(key)) names.set(key, new Set());
      names.get(key).add(topic.id);
      longest = Math.max(longest, key.split(' ').length);
    }
  }
  for (const section of content.sections) {
    for (const text of [...Object.values(section.text), section.lead, section.heading, section.words ?? '']) for (const word of tokens(text)) vocabulary.add(word);
  }
  for (const name of names.keys()) for (const word of name.split(' ')) vocabulary.add(word);
  const single = [...names.keys()].filter((name) => name.length >= 4 && /^[a-z]+$/.test(name));
  return {
    content,
    names,
    longest,
    vocabulary,
    single,
    level(id) {
      const level = TIERS.includes(id) ? id : TIERS[0];
      if (!levels.has(level)) levels.set(level, indexLevel(content, level));
      return levels.get(level);
    },
  };
}

// ---- Reading the question --------------------------------------------------------------

/** Letters added, dropped, changed or swapped. Stops early once past `limit`. */
function typos(a, b, limit) {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  let before = [];
  let last = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    const row = [i];
    for (let j = 1; j <= b.length; j += 1) {
      row[j] = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], before[j - 2] + 1);
    }
    before = last;
    last = row;
  }
  return last[b.length];
}

function correctSpelling(guide, word) {
  if (word.length < 5 || !/^[a-z]+$/.test(word) || STOP.has(word) || guide.vocabulary.has(word) || guide.vocabulary.has(singular(word))) return null;
  const limit = word.length >= 8 ? 2 : 1;
  let best = null;
  for (const name of guide.single) {
    if (name[0] !== word[0]) continue;
    const distance = typos(word, name, limit);
    if (distance <= limit && (!best || distance < best.distance)) best = { name, distance };
  }
  return best?.name ?? null;
}

/** Finds the objects and guides a question names, longest names first. */
function findTopics(guide, list) {
  const found = [];
  for (let start = 0; start < list.length; start += 1) {
    for (let size = Math.min(guide.longest, list.length - start); size > 0; size -= 1) {
      const span = list.slice(start, start + size);
      const last = span.at(-1);
      const exact = span.join(' ');
      const joined = guide.names.has(exact) || NOT_PLURAL.has(singular(last)) ? exact : [...span.slice(0, -1), singular(last)].join(' ');
      const ids = guide.names.get(joined);
      if (!ids) continue;
      const before = (list[start - 1] === 'the' ? list[start - 2] : list[start - 1]) ?? '';
      const after = list[start + size] ?? '';
      // "a moon", "which moon" and "moon of Saturn" are about moons in general.
      const general = (joined === 'moon' && (/^(?:a|an|any|which|what|its|their|another|biggest|largest|smallest|every|each|s|icy|first)$/.test(before) || after === 'of'))
        || (/^giants?$/.test(joined) && /^(?:gas|ice)$/.test(before))
        || (size === 1 && STOP.has(joined));
      if (general) break;
      found.push({ ids: [...ids], start, end: start + size, words: span, before });
      start += size - 1;
      break;
    }
  }
  return found;
}

export function readQuestion(guide, raw) {
  const asked = String(raw ?? '').slice(0, MAX_QUESTION).trim();
  let list = tokens(asked);
  const corrected = [];
  list = list.map((word) => {
    const better = correctSpelling(guide, word);
    if (better) corrected.push({ from: word, to: better });
    return better ?? word;
  });
  const plain = list.join(' ');
  const measured = plain.replace(/\blight years?\b/g, 'lightyears');
  let named = findTopics(guide, list);
  const intents = [];
  const spent = new Set();
  // "Why is Venus hotter than Mercury?" is the title of a page, so it asks for that page.
  const title = named.length === 1 && list.length > 2 && named[0].words.length === list.length;
  for (const intent of title ? [] : INTENTS) {
    const match = intent.test.exec(measured);
    if (!match) continue;
    intents.push(intent);
    if (intent.keep) continue;
    for (const word of match[0].split(' ')) if (intent.uses?.test(word) ?? true) spent.add(word);
  }
  if (intents.some(({ id }) => id === 'distance') && named.length > 1) {
    named = named.filter((name) => !name.ids.includes('light-years'));
    for (const word of ['light', 'year', 'years']) spent.add(word);
  }
  // "How far is Mars from Earth" is about Mars. Earth is a condition the answer has to meet.
  const comparing = COMPARE.test(plain);
  let subjects = named;
  if (!comparing && named.length > 1) {
    const free = named.filter(({ before }) => !/^(?:from|to|than|like|around|near)$/.test(before));
    subjects = free.length ? free : named.slice(-1);
  }
  const conditions = [...new Set(named.filter((name) => !subjects.includes(name)).flatMap((name) => name.words).filter(useful))];
  const inNames = new Set(named.flatMap((name) => name.words));
  const terms = [...new Set(list.filter((word) => useful(word) && !spent.has(word) && !inNames.has(word)))];
  return { asked, plain, corrected, intents, terms, conditions, topics: [...new Set(subjects.flatMap((name) => name.ids))], groups: subjects.map((name) => name.ids), named: subjects.map((name) => plainName(name.words.join(' '))), comparing: comparing && subjects.length > 1 };
}

// ---- Finding and quoting ------------------------------------------------------------------

function scoreRows(guide, level, query) {
  const { rows, idf, average } = guide.level(level);
  const { intents } = query;
  const stems = [...new Set([...query.terms, ...query.conditions].map(stem))];
  const groups = query.groups.map((ids, i) => ({
    ids,
    asked: query.named?.[i] ?? '',
    names: ids.flatMap((id) => (guide.content.topics.get(id)?.aliases ?? []).slice(0, 2).map((alias) => tokens(alias).filter(useful).map(stem))).filter((parts) => parts.length),
  }));
  const wanted = intents.filter((intent) => intent.strict);
  const whole = stems.reduce((sum, word) => sum + idf(word), 0) + wanted.length * 4;
  const general = !stems.length && !intents.length;
  const scored = [];
  for (const indexed of rows) {
    let row = indexed;
    const { section, counts, length } = row;
    // 4: this section belongs to a named topic. 3: it is also about one. 1: it only mentions one.
    const matches = groups.map(({ ids, names }) => {
      if (ids.includes(section.topic)) return 4;
      if (section.about.some((id) => ids.includes(id))) return 3;
      return names.some((parts) => parts.every((word) => counts.has(word))) ? 1 : 0;
    }).filter(Boolean);
    let near = Math.max(0, ...matches);
    if (groups.length && (!near || (near === 1 && general))) continue;
    const together = !query.comparing && matches.length > 1;
    if (together) near += general ? 10 : 3;
    let covered = 0;
    let score = 0;
    let hits = 0;
    for (const word of stems) {
      const direct = counts.get(word) ?? 0;
      const similar = direct ? 0 : Math.max(0, ...(SYNONYMS[word] ?? []).map((other) => counts.get(other) ?? 0));
      const count = direct || similar;
      if (!count) continue;
      const weight = idf(word) * (direct ? 1 : 0.5);
      hits += 1;
      covered += weight;
      score += weight * ((count * 2.2) / (count + 1.2 * (0.4 + 0.6 * (length / average))));
    }
    // "Biggest planet" side by side says more than the same two words far apart, and most of
    // all in the words kept for exactly that question.
    const adjacent = (text) => keyWords(text).some((word, i, all) => word !== all[i + 1] && stems.includes(word) && stems.includes(all[i + 1]));
    if (hits > 1) score += adjacent(section.words ?? '') ? 8 : adjacent(row.text) ? 4 : 0;
    let fits = 0;
    let measured = 0;
    for (const intent of intents) {
      if (!intent.fits(section, row.text)) {
        // The simplest wording can leave the figure out. Use an older one that has it, and label it.
        const tier = intent.strict && TIERS.find((id) => harder(id, level) && section.text[id] && intent.fits(section, section.text[id]));
        if (!tier) continue;
        row = { ...indexed, text: section.text[tier], tier };
      }
      fits += 1;
      if (intent.strict) { measured += 1; covered += 4; }
      if (intent.prefers?.test(`${section.lead} ${row.text}`)) score += 3;
    }
    if (stems.length || wanted.length) {
      if (!score && !measured && !(near >= 3 && fits)) continue;
    } else if (!groups.length) continue;
    const coverage = whole ? covered / whole : 1;
    score += fits * 6 + near;
    if (general) {
      score += { overview: 9, finding: 7, story: 6, puzzle: 6, model: level === 'science' ? 8 : 2, wow: 5, line: 2, chapter: 1, landmark: 1, outlier: 1 }[section.field] ?? 0;
      // "What is a super-Earth?" wants the page with that name before a planet that lists it as another name.
      if (groups.some(({ ids, asked }) => ids.length > 1 && ids.includes(section.topic) && asked === plainName(guide.content.topics.get(section.topic).name))) score += 3;
    }
    else if (section.field === 'overview') score += 1.5;
    if (harder(row.tier, level) && section.only !== 'science') score *= 0.75;
    if (row.simpler) score *= 0.85;
    if (near === 1) score *= 0.4;
    // A passage that only mentions the topic, or misses a condition, is never the exact answer.
    const meets = (!groups.length || near > 1) && query.conditions.every((word) => counts.has(stem(word)));
    scored.push({ row, coverage, hits, fits, measured, meets, score: score * (0.35 + 0.65 * Math.min(1, coverage)) });
  }
  // Each section appears once, in its best wording.
  const seen = new Set();
  return scored.sort((a, b) => b.score - a.score || a.row.order - b.row.order)
    .filter(({ row }) => !seen.has(row.section.id) && seen.add(row.section.id));
}

const sentences = (text) => text.split(/(?<=[.!?…”])\s+(?=[\p{Lu}\d“‘])/u);

/** The most relevant run of whole sentences. The result is always a slice of `text`. */
export function quoteFrom(text, terms, limit) {
  if (text.length <= limit) return { quote: text, before: false, after: false };
  const parts = sentences(text);
  const wanted = new Set(terms.map(stem));
  const value = parts.map((part) => tokens(part).reduce((sum, word) => sum + (wanted.has(stem(word)) ? 1 : 0), 0));
  let from = value.indexOf(Math.max(...value));
  let to = from + 1;
  const span = (a, b) => parts.slice(a, b).join(' ').length;
  while (true) {
    if (to < parts.length && span(from, to + 1) <= limit) to += 1;
    else if (from > 0 && span(from - 1, to) <= limit) from -= 1;
    else break;
  }
  const quote = parts.slice(from, to).join(' ');
  return { quote, before: from > 0, after: to < parts.length };
}

const KINDS = [
  ['paper', 'Research paper', /(?:^|\.)(?:doi\.org|nature\.com|ncbi\.nlm\.nih\.gov|sciencedirect\.com|iop\.org|arxiv\.org|geochemicalperspectivesletters\.org)$/],
  ['data', 'Data or technical archive', /(?:^|\.)(?:ssd\.jpl\.nasa\.gov|ntrs\.nasa\.gov|nssdc\.gsfc\.nasa\.gov|svs\.gsfc\.nasa\.gov|pds-geosciences\.wustl\.edu|archives\.esac\.esa\.int|stratigraphy\.org)$/],
  ['agency', 'Science agency', /(?:^|\.)(?:nasa\.gov|esa\.int|noaa\.gov|weather\.gov|wmo\.int|usgs\.gov)$/],
  ['observatory', 'Observatory or mission team', /(?:^|\.)(?:esahubble\.org|eso\.org|eventhorizontelescope\.org|ligo\.caltech\.edu|cfht\.hawaii\.edu|stsci\.edu|noirlab\.edu|iau\.org)$/],
  ['museum', 'Museum', /(?:^|\.)si\.edu$/],
];

/** Says what sort of page a citation is, from its address alone. */
export function sourceKind(url) {
  const { hostname, pathname } = new URL(url);
  if (/zenodo/.test(pathname)) return { id: 'data', label: 'Data or technical archive' };
  const [id, label] = KINDS.find(([, , pattern]) => pattern.test(hostname)) ?? ['other', 'Reference'];
  return { id, label };
}
const ORDER = ['paper', 'data', 'observatory', 'agency', 'museum', 'other'];

function passageOf(guide, level, row, terms) {
  const { section, text, tier } = row;
  const topic = guide.content.topics.get(section.topic);
  const cut = quoteFrom(text, [...terms], QUOTE_LENGTH[level]);
  const visible = section.only !== 'science' || level === 'science';
  return {
    id: section.id, topic: topic.id, topicName: topic.name, heading: section.heading, lead: section.lead, field: section.field, ...cut,
    writtenFor: tier === 'science' && level !== 'science' ? 'science' : harder(tier, level) ? 'older' : null,
    status: section.status ? { id: section.status, label: STATUS[section.status], text: section.statusText ?? '' } : null,
    method: section.method ?? '', note: section.note ?? '', mustSay: Boolean(section.mustSay || section.unprinted),
    route: section.route, pick: section.pick ?? null, press: visible ? section.press : [], reveal: visible ? section.reveal : [], exact: visible && section.reveal.length > 0,
    sources: section.sources,
  };
}

function sourcesOf(passages, level) {
  const byUrl = new Map();
  passages.forEach((passage, i) => {
    for (const source of passage.sources) {
      if (!byUrl.has(source.url)) byUrl.set(source.url, { ...source, kind: sourceKind(source.url), passages: [] });
      byUrl.get(source.url).passages.push(i + 1);
    }
  });
  const list = [...byUrl.values()];
  return level === 'science' ? list.sort((a, b) => ORDER.indexOf(a.kind.id) - ORDER.indexOf(b.kind.id)) : list;
}

function choose(scored, query, level) {
  const limit = QUOTES[level];
  const best = scored[0];
  // With nothing else to go on, only sections of the kind asked for count.
  const only = !query.terms.length && query.intents.length > 0 && best.fits > 0;
  const enough = scored.filter((item) => item.score >= best.score * (query.comparing ? 0.3 : 0.42) && item.coverage >= Math.min(0.34, best.coverage) && (!only || item.fits));
  const chosen = [];
  const texts = new Set();
  const take = (item) => {
    if (!item || chosen.length >= limit || chosen.includes(item) || texts.has(item.row.text)) return;
    chosen.push(item);
    texts.add(item.row.text);
  };
  if (!query.comparing) {
    enough.forEach(take);
    return chosen;
  }
  // A comparison takes turns, so each thing named gets the same share.
  const queues = query.groups.map((ids) => enough.filter((item) => ids.includes(item.row.section.topic)));
  for (let turn = 0; queues.some((queue) => turn < queue.length); turn += 1) for (const queue of queues) take(queue[turn]);
  if (!chosen.length) enough.forEach(take);
  return chosen;
}

function relatedTo(guide, topics, scored, starters) {
  const list = [];
  const push = (id) => {
    const topic = guide.content.topics.get(id);
    if (topic && !list.some((item) => item.id === id)) list.push({ id, name: topic.name, kind: topic.kind, route: topic.route });
  };
  topics.forEach(push);
  for (const { row } of scored.slice(0, 12)) push(row.section.topic);
  for (const id of topics) {
    push(guide.content.topics.get(id)?.parent);
    for (const topic of guide.content.topics.values()) if (topic.parent === id) push(topic.id);
  }
  const real = list.length > 0;
  if (!real) starters.forEach(push);
  return { list: list.slice(0, 5), real };
}
const STARTERS = ['earth', 'moon', 'sun', 'black-hole-basics', 'era:cretaceous'];

/** Questions the atlas can answer next about a topic. "It" is resolved by this answer's own context. */
export function nextQuestions(guide, topicId, used = new Set()) {
  const mine = guide.content.sections.filter((section) => section.topic === topicId || (section.about[0] === topicId && ['why', 'model'].includes(section.field)));
  const can = (id) => !used.has(id) && mine.some((section) => INTENTS.find((intent) => intent.id === id).fits(section, ''));
  return [
    ['distance', 'How far away is it?'], ['size', 'How big is it?'], ['composition', 'What is it made of?'], ['moons', 'How many moons does it have?'],
    ['evidence', 'How do we know?'], ['open', 'What don’t we know yet?'], ['history', 'Who discovered it?'],
  ].filter(([id]) => can(id)).map(([, question]) => question);
}

// ---- The answer ---------------------------------------------------------------------------

const inWords = (names) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`);

/**
 * Answers one question from the index.
 * `context` is the `context` of an earlier answer, or null. It holds topic ids and
 * the last question's words, is capped, and is only ever kept by the caller.
 */
export function answerQuestion(guide, question, { level = 'little', context = null, wide = false } = {}) {
  const tier = TIERS.includes(level) ? level : TIERS[0];
  let query = readQuestion(guide, question);
  const blank = { question: query.asked, level: tier, corrected: query.corrected, passages: [], sources: [], related: [], relatedIsMatch: false, followUps: [], objects: [], subject: null, followsFrom: null };
  const topicName = (id) => guide.content.topics.get(id)?.name ?? '';
  const starters = () => relatedTo(guide, [], [], STARTERS).list;

  if (!query.plain || HELP.test(query.plain)) {
    return { ...blank, kind: 'help', message: 'Ask about a planet, moon, star, galaxy, dinosaur, space mission or idea. I look it up in this atlas and show you the exact words and sources. I do not make up answers.', related: starters(), context };
  }

  // ---- Follow-ups. Only an earlier answer can supply a missing subject.
  const more = MORE.test(query.plain);
  const bare = !query.terms.length;
  let borrowed = false;
  if (context && !wide) {
    if (query.topics.length && SWITCH.test(query.plain) && bare && !query.intents.length) {
      query = { ...query, terms: context.terms, intents: INTENTS.filter((intent) => context.intents.includes(intent.id)) };
    } else if (!query.topics.length) {
      // "Is there water there?" points back once. "Is there life anywhere?" does not.
      const back = POINTS_BACK.test(query.plain.replace(EXISTS, ' '));
      if (more || back || (bare && (query.intents.length || ECHO.test(query.plain)))) {
        borrowed = true;
        const echo = ECHO.test(query.plain) || more;
        query = { ...query, topics: context.topics, groups: context.topics.map((id) => [id]), terms: echo && !more ? context.terms : query.terms };
      }
    }
  }

  const strict = query.intents.find((intent) => intent.strict);
  if (!query.topics.length && bare) {
    const ask = strict || query.intents.length || POINTS_BACK.test(query.plain) || more;
    return {
      ...blank, kind: 'clarify', related: starters(), context,
      message: ask ? 'Which place or thing do you mean? Add its name, such as “How big is Jupiter?”' : 'I need a little more to go on. Try naming a planet, a star or an animal.',
    };
  }

  let scored = scoreRows(guide, tier, query);
  if (more) scored = scored.filter(({ row }) => !context.shown.includes(row.section.id));
  if (borrowed && !more && (scored[0]?.coverage ?? 0) < 0.55) {
    // "Does it have rings?" can fail for the last topic while the whole atlas has an answer.
    const free = { ...query, topics: [], groups: [] };
    const all = query.terms.length > 1 ? scoreRows(guide, tier, free) : [];
    if ((all[0]?.coverage ?? 0) >= 0.75) { scored = all; query = free; borrowed = false; }
  }

  const best = scored[0];
  const needs = query.topics.length ? 0.5 : 0.62;
  const measured = !strict || best?.measured > 0 || (query.terms.length > 0 && best?.coverage >= needs);
  const fitting = bare ? !query.intents.length || best?.fits > 0 : true;
  const enoughWords = query.topics.length > 0 || best?.hits >= Math.min(2, query.terms.length);
  // One object's count does not answer "how many are there?" for everything.
  const scoped = strict?.id !== 'count' || query.topics.length > 0;
  const exact = best && best.coverage >= needs && measured && fitting && enoughWords && scoped && best.meets;
  const close = best && best.coverage >= (enoughWords ? 0.3 : 0.55);
  const kind = exact ? 'answer' : close ? 'partial' : 'none';
  const names = [...new Set(query.groups.map((ids) => topicName(ids[0])))];
  const about = names.length ? ` about ${inWords(names.map((name) => (/[?,]/.test(name) ? `“${name}”` : name)))}` : '';

  if (kind === 'none') {
    const near = relatedTo(guide, query.topics, query.topics.length ? [] : scored.filter((item) => item.coverage >= 0.45), STARTERS);
    return {
      ...blank, kind, related: near.list, relatedIsMatch: near.real, followsFrom: borrowed ? names[0] : null, context,
      message: more && context ? `That is everything the atlas has${about}.` : `I could not find that${about} in this atlas, so I will not guess.`,
    };
  }

  const chosen = choose(scored, query, tier);
  const terms = [...new Set([...query.terms, ...query.terms.flatMap((word) => SYNONYMS[stem(word)] ?? [])])];
  const passages = chosen.map(({ row }) => passageOf(guide, tier, row, terms));
  const lead = passages[0].topic;
  const subject = query.topics.includes(lead) ? lead : query.topics[0] ?? lead;

  // Science mode always adds how the main object is known, if the atlas says.
  if (tier === 'science' && !passages.some((passage) => passage.field === 'evidence')) {
    const row = guide.level(tier).rows.find(({ section }) => section.topic === lead && section.field === 'evidence');
    if (row) passages.push({ ...passageOf(guide, tier, row, terms), added: true });
  }

  const objects = [...new Set([...query.topics, ...passages.map((passage) => passage.topic)])].map((id) => guide.content.topics.get(id)).filter((topic) => topic?.place).slice(0, 3);
  const shown = [...new Set([...(context?.topics.includes(subject) ? context.shown : []), ...passages.map((passage) => passage.id)])].slice(-MAX_SHOWN);
  const used = new Set(query.intents.map((intent) => intent.id));
  const others = relatedTo(guide, [subject], scored, []).list.filter((item) => !passages.some((passage) => passage.topic === item.id)).slice(0, 4);
  return {
    ...blank, kind, passages, sources: sourcesOf(passages, tier), related: others, relatedIsMatch: true,
    message: kind === 'answer' ? `Here is what the atlas says${about}.` : `I could not find an exact answer${about}. These passages are the closest I have.`,
    hypothetical: passages.some((passage) => guide.content.topics.get(passage.topic).hypothetical),
    followsFrom: borrowed ? names[0] : null,
    subject: { id: subject, name: topicName(subject) },
    objects: objects.map((topic) => ({ id: topic.id, name: topic.name })),
    followUps: nextQuestions(guide, subject, used).slice(0, 3),
    context: { topics: query.topics.length ? query.topics.slice(0, 4) : [subject], terms: query.terms.slice(0, 8), intents: [...used], shown },
  };
}

/** The topic shown on an encyclopedia page, or null. */
export function topicOnPage(guide, category, id) {
  const isHere = ({ route }) => route.view === 'article' && route.category === category && route.id === id;
  for (const topic of guide.content.topics.values()) if (isHere(topic)) return topic;
  // Some pages belong to a topic whose own article is elsewhere, such as one planet's place in a ranking.
  const section = guide.content.sections.find(isHere);
  return section ? guide.content.topics.get(section.topic) : null;
}

/** A starting context, for "Ask" buttons on an article. */
export function contextFor(guide, topicId) {
  return guide.content.topics.has(topicId) ? { topics: [topicId], terms: [], intents: [], shown: [] } : null;
}
