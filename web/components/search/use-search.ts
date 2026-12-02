import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { SearchResponse } from "@/lib/search.ts";

const DEBOUNCE_MS = 200;

async function fetchResults(q: string, signal: AbortSignal) {
  const response = await fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal });
  if (!response.ok) throw new Error(`Search failed (${response.status})`);
  return SearchResponse.parse(await response.json()).results;
}

/** Results for what's typed, fetched once typing pauses. The last results stay on screen while the next load. */
export function useSearch(input: string) {
  const [q, setQ] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => {
      setQ(input.trim());
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [input]);

  const search = useQuery({
    queryKey: ["search", q],
    queryFn: ({ signal }) => fetchResults(q, signal),
    enabled: q !== "",
    placeholderData: keepPreviousData,
    // Questions change only on ingest; the route caches for days.
    staleTime: 10 * 60 * 1000,
  });
  return { q, ...search };
}
