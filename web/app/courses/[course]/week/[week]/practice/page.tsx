import "katex/dist/katex.min.css";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { openGraph } from "@/lib/og.ts";
import { allWeeks, courseById, courseHref, mockHref } from "@/lib/queries.ts";
import { gradable, loadWeek, parseWeek, TYPE_LABEL } from "@/lib/week.tsx";

import { Practice, type PracticeQuestion } from "./practice.tsx";

type Props = PageProps<"/courses/[course]/week/[week]/practice">;

export async function generateStaticParams() {
  return (await allWeeks()).map((w) => ({ course: w.course, week: String(w.week) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { course: courseId, week } = await params;
  const course = await courseById(courseId);
  if (course === undefined) return { title: "Course not found" };
  const title = `Week ${week} practice · ${course.title}`;
  const description = `Week ${week} of NPTEL's ${course.title}, one question at a time: instant feedback, the answer and a worked explanation for each.`;
  return {
    title,
    description,
    alternates: { canonical: `/courses/${course.id}/week/${week}/practice` },
    openGraph: openGraph(title, description),
  };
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
