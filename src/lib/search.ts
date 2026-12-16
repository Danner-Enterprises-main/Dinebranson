/**
 * One normalization for everything searchable.
 *
 * The same function must run over indexed text and over the query, or they
 * cannot meet: "Jack Henry's" returned nothing because the record reads
 * "Jack Henrys" and the search compared raw lowercased strings. Display
 * punctuation is never touched — this key is only ever compared, never shown.
 *
 * Handles: Unicode width and accent forms, case, straight and curly
 * apostrophes, and runs of punctuation or whitespace.
 */
export function searchKey(value: string): string {
  return value
    .normalize("NFKD")
    // strip combining marks, so cafe and café share a key
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    // every apostrophe form, including the curly one phones insert
    .replace(/['‘’ʼʻ`´]/g, "")
    // any other punctuation becomes a gap, so "bar-b-q" meets "bar b q"
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** True when every word of the query appears in the indexed text. */
export function matches(haystack: string, query: string): boolean {
  const needle = searchKey(query);
  if (!needle) return true;
  const hay = searchKey(haystack);
  return needle.split(" ").every((word) => hay.includes(word));
}
