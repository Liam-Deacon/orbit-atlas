// Shared lightweight helpers; does not import the narration corpus.
export const wordCount = (s) => (String(s).trim().match(/\S+/g) ?? []).length;

export const TOUR_LEVELS = ['little', 'junior', 'teen', 'science'];
export const TOUR_PROFILES = {
  little: { pace: 0.88, pitch: 1.08, wordsPerMinute: 116 },
  junior: { pace: 0.97, pitch: 1.02, wordsPerMinute: 126 },
  teen: { pace: 1, pitch: 1, wordsPerMinute: 130 },
  science: { pace: 0.98, pitch: 0.98, wordsPerMinute: 127 },
};

/** A tour from chapters written for one reading age: [{ title, text, sources }]. */
export function authoredTour({ id, name, level, chapters: script }) {
  const profile = TOUR_PROFILES[level];
  const chapters = script.map((c) => ({ ...c, words: wordCount(c.text) }));
  const words = chapters.reduce((n, c) => n + c.words, 0);
  return { id, name, level, profile, chapters, words, authored: true, estimatedSeconds: Math.round(words * 60 / profile.wordsPerMinute) };
}
