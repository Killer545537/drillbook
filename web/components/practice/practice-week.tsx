import { Suspense } from "react";

import { CourseCredit } from "@/components/courses/course-credit.tsx";
import { courseHref, mockHref, type QuestionRow } from "@/lib/queries.ts";
import { gradable, type markdownFor, requireWeek, TYPE_LABEL } from "@/lib/week.tsx";

import { Practice, type PracticeQuestion } from "./practice.tsx";

/** A question row as Practice shows it, its markdown rendered on the server. */
export function toPracticeQuestion(
  r: QuestionRow,
  { md, inline }: Awaited<ReturnType<typeof markdownFor>>,
): PracticeQuestion {
  return Object.assign(gradable(r), {
    id: r.id,
    num: r.num,
    marks: r.marks,
    typeLabel: TYPE_LABEL[r.type],
    stem: md(r.stemMd),
    options: r.options?.map((o) => ({ key: o.key, md: inline(o.md) })) ?? null,
    official: md(r.explanationOfficial),
    generated: md(r.explanationGenerated),
  });
}

/** One week as a practice session: questions rendered on the server, graded in the browser. */
type Params = Pick<PageProps<"/courses/[course]/week/[week]/practice">, "params">;

/** The week from the URL. Its params differ per link, so the page streams in behind Suspense and the route's App
 * Shell stays shareable across every week. */
export function PracticeWeek({ params }: Params) {
  return (
    <Suspense>
      <Week params={params} />
    </Suspense>
  );
}

async function Week({ params }: Params) {
  const { course: courseId, week: weekParam } = await params;
  const { course, rows, md, inline, week } = await requireWeek(courseId, weekParam);
  return (
    <Practice
      questions={rows.map((r) => toPracticeQuestion(r, { md, inline }))}
      mode="practice"
      title={`Week ${week}`}
      backHref={courseHref(course.id)}
      backLabel={course.title}
      mockHref={mockHref(course.id, week)}
      credit={<CourseCredit course={course} />}
    />
  );
}
