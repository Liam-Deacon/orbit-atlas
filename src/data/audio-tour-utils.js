// Shared lightweight text helper; does not import the narration corpus.
export const wordCount = (s) => (String(s).trim().match(/\S+/g) ?? []).length;
