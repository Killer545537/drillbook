import { listCourses } from "@/lib/queries.ts";

import { Library } from "./library.tsx";

/** The course library, filled from the cached course list. */
export async function CourseLibrary() {
  return <Library courses={await listCourses()} />;
}
