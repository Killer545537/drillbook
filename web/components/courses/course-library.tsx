import { Suspense } from "react";

import { listCourses } from "@/lib/queries.ts";
import { practisedByCourse } from "@/progress/queries.ts";

import { Library } from "./library.tsx";

type Course = Awaited<ReturnType<typeof listCourses>>[number];

const withPractised = (courses: Course[], practised: Record<string, number> = {}) =>
  courses.map((c) => Object.assign({}, c, { practised: practised[c.id] ?? 0 }));

async function LearnerLibrary({ courses }: { courses: Course[] }) {
  return <Library courses={withPractised(courses, (await practisedByCourse()) ?? undefined)} />;
}

/** The course library from the cached course list. A signed-in learner's progress streams into the cards; until
 * then, and for a guest, every course reads "Not started". */
export async function CourseLibrary() {
  const courses = await listCourses();
  return (
    <Suspense fallback={<Library courses={withPractised(courses)} />}>
      <LearnerLibrary courses={courses} />
    </Suspense>
  );
}
