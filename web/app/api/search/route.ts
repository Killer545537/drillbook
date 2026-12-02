import type { NextRequest } from "next/server";

import { searchQuestions } from "@/lib/queries.ts";
import { SearchParams, toTsQuery } from "@/lib/search.ts";

// A route handler, not a Server Action: actions run one at a time per client, so typed searches would queue.
export async function GET(request: NextRequest) {
  const params = SearchParams.safeParse({ q: request.nextUrl.searchParams.get("q") ?? undefined });
  if (!params.success) return Response.json({ error: params.error.issues[0]?.message }, { status: 400 });
  const tsQuery = toTsQuery(params.data.q);
  return Response.json({ results: tsQuery === "" ? [] : await searchQuestions(tsQuery) });
}
