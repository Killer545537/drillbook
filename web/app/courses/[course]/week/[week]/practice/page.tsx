import "katex/dist/katex.min.css";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { mockHref } from "@/lib/queries.ts";
import { gradable, loadWeek, parseWeek, TYPE_LABEL } from "@/lib/week.tsx";

import { Practice, type PracticeQuestion } from "./practice.tsx";

type Props = PageProps<"/courses/[course]/week/[week]/practice">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Practice · Week ${(await params).week} · Drillbook` };
}

export default async function PracticePage({ params }: Props) {
  const { course: courseId, week: weekParam } = await params;
  const week = parseWeek(weekParam);
  const loaded = week === undefined ? null : await loadWeek(courseId, week);
  if (week === undefined || loaded === null) notFound();
  const { course, rows, md, inline } = loaded;

  const questions: PracticeQuestion[] = rows.map((r) =>
    Object.assign(gradable(r), {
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
      backHref={`/courses/${course.id}`}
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
