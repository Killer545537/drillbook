import type { Metadata } from "next";

import { ReviewBody } from "@/components/review/review-body.tsx";
import { ReviewHeader } from "@/components/review/review-header.tsx";

export const metadata: Metadata = {
  title: "Mistake ledger",
  description: "The questions you got wrong, brought back for review when they are due.",
  robots: { index: false, follow: true },
};

export default function ReviewPage() {
  return (
    <>
      <ReviewHeader />
      <ReviewBody />
    </>
  );
}
