import type { Gradable, Response } from "@drillbook/schema/grade";

/** One mock answer as the results URL and submitMock carry it (q<num>=b, a.c for MSQ, 64 for numeric; see
 * resultsHref in components/mock/mock.tsx), in the shape its question type grades. Undefined means skipped. */
export function responseOf(q: Gradable, raw: string | undefined): Response | undefined {
  if (raw === undefined || raw === "") return undefined;
  if (q.type === "msq") return raw.split(".");
  if (q.type === "mcq") return raw;
  return /^-?\d+$/u.test(raw) ? Number(raw) : undefined;
}
