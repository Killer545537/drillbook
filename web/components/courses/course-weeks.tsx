import { type CourseDetail, practiceHref } from "@/lib/queries.ts";

import { CourseAside } from "./course-aside.tsx";
import { type WeekRow, Weeks } from "./weeks.tsx";

/** Weeks 1…N from the course, plus any other week that has questions (some courses have a week 0). */
function weekRows(course: CourseDetail): WeekRow[] {
  const available = new Map(course.weekStats.map((w) => [w.week, w.total]));
  return [...new Set([...Array.from({ length: course.weeks }, (_, i) => i + 1), ...available.keys()])]
    .toSorted((a, b) => a - b)
    .map((week) => ({
      week,
      total: available.get(week) ?? 0,
      href: available.has(week) ? practiceHref(course.id, week) : null,
    }));
}

/** The week list with the study-mode aside beside it. */
export function CourseWeeks({ course }: { course: CourseDetail }) {
  return (
    <div className="flex flex-wrap items-start gap-6">
      <Weeks weeks={weekRows(course)} />
      <CourseAside course={course} />
    </div>
  );
}
