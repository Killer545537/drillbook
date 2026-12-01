import "katex/dist/katex.min.css";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { openGraph } from "@/lib/og.ts";
import { allWeeks, courseById, courseHref, mockHref } from "@/lib/queries.ts";
import { loadWeek, parseWeek } from "@/lib/week.tsx";

import { Mock, type MockQuestion } from "./mock.tsx";

type Props = PageProps<"/courses/[course]/week/[week]/mock">;

export async function generateStaticParams() {
  return (await allWeeks()).map((w) => ({ course: w.course, week: String(w.week) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { course: courseId, week } = await params;
  const course = await courseById(courseId);
  if (course === undefined) return { title: "Course not found" };
  const title = `Week ${week} mock test · ${course.title}`;
  const description = `Run week ${week} of NPTEL's ${course.title} as a timed exam. Answers and explanations appear when you submit.`;
  return {
    title,
    description,
    alternates: { canonical: `/courses/${course.id}/week/${week}/mock` },
    openGraph: openGraph(title, description),
  };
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
      backHref={courseHref(course.id)}
      backLabel={course.title}
      resultsBase={mockHref(course.id, week)}
    />
  );
}
