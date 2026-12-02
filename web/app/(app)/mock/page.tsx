import type { Metadata } from "next";

import { MockIndex, MockIndexHeader } from "@/components/mock/mock-index.tsx";

export const metadata: Metadata = {
  title: "Mock tests",
  description: "Run any NPTEL assignment week as a timed exam, with your best score beside each.",
};

export default function MockTestsPage() {
  return (
    <>
      <MockIndexHeader />
      <MockIndex />
    </>
  );
}
