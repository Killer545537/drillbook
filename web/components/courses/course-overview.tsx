import { Suspense } from "react";

import { requireCourse } from "@/lib/queries.ts";

import { CourseHeader } from "./course-header.tsx";
import { CourseStats } from "./course-stats.tsx";
import { CourseWeeks } from "./course-weeks.tsx";

type Params = Pick<PageProps<"/courses/[course]">, "params">;

/** A course's header, stats and weeks. The course comes from the URL, which differs per link, so it streams in behind
 * Suspense and the route's App Shell stays shareable across courses. */
export function CourseOverview({ params }: Params) {
  return (
    <Suspense>
      <Course params={params} />
    </Suspense>
  );
}

async function Course({ params }: Params) {
  const course = await requireCourse((await params).course);
  return (
    <>
      <CourseHeader course={course} />
      <CourseStats course={course} />
      <CourseWeeks course={course} />
    </>
  );
}
