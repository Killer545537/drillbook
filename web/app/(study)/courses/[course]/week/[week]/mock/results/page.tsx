import type { Metadata } from "next";

import { MockResults } from "@/components/mock/results.tsx";

// The URL carries one learner's answers, so keep it out of search results.
export const metadata: Metadata = { title: "Mock test results", robots: { index: false, follow: true } };

export default function MockResultsPage({
  params,
  searchParams,
}: PageProps<"/courses/[course]/week/[week]/mock/results">) {
  return <MockResults params={params} searchParams={searchParams} />;
}
