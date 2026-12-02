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

// LaTeX commands a snippet spells out; any other \command shows as its name.
const SYMBOLS: Record<string, string> = {
  times: "×",
  cdot: "·",
  le: "≤",
  leq: "≤",
  ge: "≥",
  geq: "≥",
  ne: "≠",
  neq: "≠",
  in: "∈",
  notin: "∉",
  to: "→",
  rightarrow: "→",
  infty: "∞",
  dots: "…",
  ldots: "…",
  cdots: "⋯",
  sum: "∑",
  sqrt: "√",
  Theta: "Θ",
  theta: "θ",
  Omega: "Ω",
  omega: "ω",
  alpha: "α",
  beta: "β",
  lambda: "λ",
  pi: "π",
  sigma: "σ",
  quad: " ",
  qquad: " ",
};
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const SUB = "₀₁₂₃₄₅₆₇₈₉";
const digits = (n: string, set: string) => n.replaceAll(/\d/gu, (d) => set[Number(d)] ?? d);

/** The inside of a $…$ as readable text: `O(n \log n)` → O(n log n), `n^2` → n², `e_3` → e₃, `\text{Cost}` →
 * Cost. Search shows snippets as plain text (never HTML), so KaTeX can't render them. */
export function plainMath(tex: string) {
  return tex
    .replaceAll(/\\(?:text|mathrm|mathbf|mathit|operatorname|boxed)\{([^{}]*)\}/gu, "$1")
    .replaceAll(/\^\{?(\d+)\}?/gu, (_, n: string) => digits(n, SUP))
    .replaceAll(/_\{?(\d+)\}?/gu, (_, n: string) => digits(n, SUB))
    .replaceAll(/\\([A-Za-z]+)/gu, (_, name: string) => SYMBOLS[name] ?? name)
    .replaceAll(/\\[,;:! ]/gu, " ")
    .replaceAll(/[{}]/gu, "");
}

/** A ts_headline of a stem as plain runs: math made readable, markdown punctuation dropped, whitespace collapsed,
 * matches flagged. Only text inside $…$ is treated as LaTeX, so a set like {1, 2} in prose keeps its braces. */
export function snippetRuns(headline: string) {
  const plain = headline
    .replaceAll(/\$\$?([^$]+)\$\$?/gu, (_, tex: string) => plainMath(tex))
    .replaceAll(/```\w*|`|\*+|\$|\\(?=[_*#])/gu, "")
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
