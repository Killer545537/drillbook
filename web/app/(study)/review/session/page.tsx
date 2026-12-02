import type { Metadata } from "next";

import { ReviewSession } from "@/components/review/review-session.tsx";

export const metadata: Metadata = {
  title: "Review session",
  description: "The questions from your mistake ledger that are due today, one at a time.",
  robots: { index: false, follow: true },
};

export default function ReviewSessionPage() {
  return <ReviewSession />;
}
