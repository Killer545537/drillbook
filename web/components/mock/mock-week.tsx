import { CourseCredit } from "@/components/courses/course-credit.tsx";
import { courseHref, mockHref } from "@/lib/queries.ts";
import { requireWeek } from "@/lib/week.tsx";

import { Mock } from "./mock.tsx";
import { PastAttempts } from "./past-attempts.tsx";

/** One week as a timed mock test. */
export async function MockWeek({ course: courseId, week: weekParam }: { course: string; week: string }) {
  const { course, rows, md, inline, week } = await requireWeek(courseId, weekParam);
  // Only what's needed to answer: no answers, no explanations, so nothing leaks before submit.
  const questions = rows.map((r) => ({
    num: r.num,
    type: r.type,
    stem: md(r.stemMd),
    options: r.options?.map((o) => ({ key: o.key, md: inline(o.md) })) ?? null,
  }));
  return (
    <>
      <Mock
        courseId={course.id}
        week={week}
        questions={questions}
        title={`Week ${week} mock test`}
        heading={`Run week ${week} as an exam.`}
        backHref={courseHref(course.id)}
        backLabel={course.title}
        resultsBase={mockHref(course.id, week)}
        pastAttempts={<PastAttempts courseId={course.id} week={week} />}
      />
      <p className="m-0 mx-auto w-full max-w-[1280px] px-6 pb-12 type-caption text-ink-subtle">
        <CourseCredit course={course} />
      </p>
    </>
  );
}
