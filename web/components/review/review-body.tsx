import { listCourses } from "@/lib/queries.ts";

import { Ledger } from "./ledger.tsx";
import { ReviewAside } from "./review-aside.tsx";

/** The ledger, filterable by course, with the explainer aside. */
export async function ReviewBody() {
  const courses = await listCourses();
  return (
    <div className="flex flex-wrap items-start gap-6">
      <Ledger courses={courses.map((c) => c.title)} />
      <ReviewAside />
    </div>
  );
}
