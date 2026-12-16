import { TOWNS } from "../data/seed";

/**
 * Landmarks worth naming. Two Auntie Anne's listings in Branson were
 * indistinguishable on a card; "Branson Landing" and "Tanger Outlets" tell
 * them apart the way a local would.
 */
const LANDMARKS: Array<[RegExp, string]> = [
  [/branson landing/i, "Branson Landing"],
  [/\btanger\b/i, "Tanger Outlets"],
  [/silver dollar city/i, "Silver Dollar City"],
  [/top of the rock/i, "Top of the Rock"],
  [/branson hills/i, "Branson Hills"],
  [/the landing/i, "Branson Landing"],
];

/**
 * The street, only when the address really starts with a house number and what
 * follows is not just the town repeated. Sparse records hold "Branson" and
 * nothing else, which must never be printed as a street name.
 */
export function streetOf(address: string | null | undefined, town: string): string | null {
  if (!address) return null;
  const numbered = address.match(/^\s*[\d-]+\s+(.*)$/);
  if (!numbered) return null;
  const rest = numbered[1]
    .replace(/,?\s*(ste|suite|unit|space|#|bldg).*$/i, "")
    .replace(/,.*$/, "")
    .trim();
  if (!rest || rest.toLowerCase() === town.toLowerCase()) return null;
  return rest;
}

/** A named landmark where we have one, otherwise the street. Never invented. */
export function branchLabel(address: string | null | undefined, town: string): string | null {
  if (!address) return null;
  for (const [pattern, label] of LANDMARKS) if (pattern.test(address)) return label;
  return streetOf(address, town);
}

/** "Branson Landing · Branson" — where this listing actually is, for a card. */
export function placeLine(r: { address?: string | null; town: string }): string {
  const town = TOWNS[r.town] ?? r.town;
  const branch = branchLabel(r.address, town);
  return branch ? `${branch} · ${town}` : town;
}
