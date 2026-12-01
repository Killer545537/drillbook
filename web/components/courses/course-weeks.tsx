import { Suspense } from "react";

import { type CourseDetail, practiceHref } from "@/lib/queries.ts";
import { courseProgress } from "@/progress/queries.ts";

import { CourseAside } from "./course-aside.tsx";
import { type WeekRow, Weeks } from "./weeks.tsx";

/** Weeks 1…N from the course, plus any other week that has questions (some courses have a week 0). */
function weekRows(course: CourseDetail, latest: { week: number; num: number; correct: boolean }[] = []): WeekRow[] {
  const available = new Map(course.weekStats.map((w) => [w.week, w.total]));
  return [...new Set([...Array.from({ length: course.weeks }, (_, i) => i + 1), ...available.keys()])]
    .toSorted((a, b) => a - b)
    .map((week) => ({
      week,
      total: available.get(week) ?? 0,
      href: available.has(week) ? practiceHref(course.id, week) : null,
      results: Array.from(
        { length: available.get(week) ?? 0 },
        (_, i) => latest.find((l) => l.week === week && l.num === i + 1)?.correct,
      ),
    }));
}

async function LearnerWeeks({ course }: { course: CourseDetail }) {
  return <Weeks weeks={weekRows(course, (await courseProgress(course.id))?.latest)} />;
}

/** The week list with the study-mode aside beside it. A signed-in learner's results stream into the list. */
export function CourseWeeks({ course }: { course: CourseDetail }) {
  return (
    <div className="flex flex-wrap items-start gap-6">
      <Suspense fallback={<Weeks weeks={weekRows(course)} />}>
        <LearnerWeeks course={course} />
      </Suspense>
      <CourseAside course={course} />
    </div>
  );
}
