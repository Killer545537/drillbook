// Question search's contract, shared by GET /api/search (app/api/search/route.ts), its cached read
// (searchQuestions in lib/queries.ts), upsertWeek's index and the dialog in components/search/. Browser-safe: Zod only.
import { z } from "zod";

// 'english' rather than 'simple': stemming lets "graphs" find "graph" and "sorted" find "sort", and stop words stay
// out of the index. Identifiers and numbers pass through as they are; both sides stem the same way, so they still meet.
export const TS_CONFIG = "english";

export const MAX_QUERY = 100;
export const SEARCH_LIMIT = 20;
const MAX_WORDS = 8;

/** The `q` parameter: trimmed, at most MAX_QUERY characters. A missing one is an empty search. */
export const SearchParams = z.object({
  q: z.string().trim().max(MAX_QUERY, `Search is limited to ${MAX_QUERY} characters`).default(""),
});

/** A query as a tsquery string: every word must match, and the last one as a prefix, so results show while it's half
 * typed. Only letters and digits survive, so it never holds tsquery syntax. Empty when there is nothing to search. */
export function toTsQuery(q: string) {
  const words =
    q
      .toLowerCase()
      .match(/[\p{L}\p{N}]+/gu)
      ?.slice(0, MAX_WORDS) ?? [];
  return words.map((w, i) => (i === words.length - 1 ? `${w}:*` : w)).join(" & ");
}

// ts_headline marks matches with these private-use characters, which never occur in question text.
export const MATCH_START = "\uE000";
export const MATCH_END = "\uE001";
const MATCH = new RegExp(`(${MATCH_START}[^${MATCH_END}]*${MATCH_END})`, "u");

/** A ts_headline of a stem as plain runs: markdown punctuation dropped, whitespace collapsed, matches flagged. */
export function snippetRuns(headline: string) {
  const plain = headline
    .replaceAll(/```\w*|`|\*\*|\$/gu, "")
    .replaceAll(/\s+/gu, " ")
    .trim();
  return plain
    .split(MATCH)
    .filter((text) => text !== "")
    .map((text) => (text.startsWith(MATCH_START) ? { text: text.slice(1, -1), match: true } : { text, match: false }));
}

export const SearchHit = z.object({
  id: z.number(),
  courseTitle: z.string(),
  week: z.number(),
  num: z.number(),
  /** The stem around the match as plain text, split into runs so the page marks matches without rendering HTML. */
  snippet: z.array(z.object({ text: z.string(), match: z.boolean() })),
  href: z.string(),
});
export type SearchHit = z.infer<typeof SearchHit>;

export const SearchResponse = z.object({ results: z.array(SearchHit) });
