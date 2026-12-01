import "katex/dist/katex.min.css";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { mockHref } from "@/lib/queries.ts";
import { loadWeek, parseWeek } from "@/lib/week.tsx";

import { Mock, type MockQuestion } from "./mock.tsx";

type Props = PageProps<"/courses/[course]/week/[week]/mock">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Mock test · Week ${(await params).week} · Drillbook` };
}

export default async function MockPage({ params }: Props) {
  const { course: courseId, week: weekParam } = await params;
  const week = parseWeek(weekParam);
  const loaded = week === undefined ? null : await loadWeek(courseId, week);
  if (week === undefined || loaded === null) notFound();
  const { course, rows, md, inline } = loaded;

  // Only what's needed to answer: no answers, no explanations, so nothing leaks before submit.
  const questions: MockQuestion[] = rows.map((r) => ({
    num: r.num,
    type: r.type,
    stem: md(r.stemMd),
    options: r.options?.map((o) => ({ key: o.key, md: inline(o.md) })) ?? null,
  }));

  return (
    <Mock
      questions={questions}
      title={`Week ${week} mock test`}
      heading={`Run week ${week} as an exam.`}
      backHref={`/courses/${course.id}`}
      backLabel={course.title}
      resultsBase={mockHref(course.id, week)}
    />
  );
}
