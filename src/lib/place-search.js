// Pure normalization and ranking for the in-browser place finder.
export function searchText(value) {
  return String(value ?? '').normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

export function rankEntries(entries, query) {
  const words = searchText(query).split(' ').filter(Boolean);
  if (!words.length) return entries;
  const phrase = words.join(' ');
  return entries.map((entry, index) => {
    const name = searchText(entry.name);
    const aliases = (entry.aliases ?? []).map(searchText);
    const text = [name, ...aliases, searchText(entry.kind), searchText(entry.groupName), searchText(entry.parentName)].join(' ');
    const compact = text.replaceAll(' ', '');
    if (!words.every((word) => text.includes(word) || (/\d/.test(word) && compact.includes(word)))) return null;
    const score = name === phrase ? 0 : aliases.includes(phrase) ? 1 : name.startsWith(phrase) ? 2 : aliases.some((alias) => alias.startsWith(phrase)) ? 3
      : (name.replaceAll(' ', '') === phrase.replaceAll(' ', '') || aliases.some((alias) => alias.replaceAll(' ', '') === phrase.replaceAll(' ', ''))) ? 4 : name.includes(phrase) ? 5 : 6;
    return { score, index, entry };
  }).filter(Boolean).sort((a, b) => a.score - b.score || a.index - b.index).map(({ entry }) => entry);
}
