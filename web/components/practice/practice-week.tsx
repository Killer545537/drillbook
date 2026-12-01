import { courseHref, mockHref } from "@/lib/queries.ts";
import { gradable, requireWeek, TYPE_LABEL } from "@/lib/week.tsx";

import { Practice } from "./practice.tsx";

/** One week as a practice session: questions rendered on the server, graded in the browser. */
export async function PracticeWeek({ course: courseId, week: weekParam }: { course: string; week: string }) {
  const { course, rows, md, inline, week } = await requireWeek(courseId, weekParam);
  const questions = rows.map((r) =>
    Object.assign(gradable(r), {
      id: r.id,
      num: r.num,
      marks: r.marks,
      typeLabel: TYPE_LABEL[r.type],
      stem: md(r.stemMd),
      options: r.options?.map((o) => ({ key: o.key, md: inline(o.md) })) ?? null,
      official: md(r.explanationOfficial),
      generated: md(r.explanationGenerated),
    }),
  );
  return (
    <Practice
      questions={questions}
      title={`Week ${week}`}
      backHref={courseHref(course.id)}
      backLabel={course.title}
      mockHref={mockHref(course.id, week)}
      credit={
        <>
          Questions from NPTEL&apos;s <a href={course.nptelUrl}>{course.title}</a>, {course.instructor},{" "}
          {course.institute}. Drillbook is not affiliated with NPTEL.
        </>
      }
    />
  );
}
