import "katex/dist/katex.min.css";
import type { Gradable } from "@drillbook/schema/grade";
import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { notFound } from "next/navigation";

import { db } from "@/db/index.ts";
import { assets, courses, questions } from "@/db/schema.ts";
import { assetRefs, type ImageInfo, Md, withImageInfo } from "@/lib/markdown.tsx";

import { Practice, type PracticeQuestion } from "./practice.tsx";

type Row = typeof questions.$inferSelect;

function gradable({ type, answer }: Row): Gradable {
  if (type === "msq" && Array.isArray(answer)) return { type, answer };
  if (type === "mcq" && typeof answer === "string") return { type, answer };
  if (type === "numeric" && typeof answer === "number") return { type, answer };
  throw new Error(`a ${type} question has the answer ${JSON.stringify(answer)}`);
}

async function loadImages(rows: Row[]) {
  const texts = rows.flatMap((r) => [
    r.stemMd,
    r.explanationOfficial ?? "",
    r.explanationGenerated ?? "",
    ...(r.options ?? []).map((o) => o.md),
  ]);
  const shas = [...new Set(texts.flatMap((t) => assetRefs(t)))];
  if (shas.length === 0) return new Map<string, ImageInfo>();
  const found = await db.select().from(assets).where(inArray(assets.sha256, shas));
  return new Map(found.map((a) => [a.sha256, a]));
}

export default async function PracticePage({ params }: PageProps<"/courses/[course]/week/[week]/practice">) {
  const { course: courseId, week: weekParam } = await params;
  const week = Number(weekParam);
  if (!Number.isInteger(week)) notFound();

  const [course, rows] = await Promise.all([
    db.query.courses.findFirst({ where: eq(courses.id, courseId) }),
    db
      .select()
      .from(questions)
      .where(
        and(eq(questions.courseId, courseId), eq(questions.week, week), sql`cardinality(${questions.seenInRuns}) > 0`),
      )
      .orderBy(asc(questions.num)),
  ]);
  if (course === undefined || rows.length === 0) notFound();

  const images = await loadImages(rows);
  const md = (text: string | null) => (text === null ? null : <Md>{withImageInfo(text, images)}</Md>);
  const practice: PracticeQuestion[] = rows.map((r) =>
    Object.assign(gradable(r), {
      num: r.num,
      marks: r.marks,
      stem: md(r.stemMd),
      options: r.options?.map((o) => ({ key: o.key, md: md(o.md) })) ?? null,
      official: md(r.explanationOfficial),
      generated: md(r.explanationGenerated),
    }),
  );

  return (
    <main className="mx-auto grid max-w-3xl gap-8 px-4 py-8">
      <header className="grid gap-1">
        <h1 className="text-2xl font-semibold">
          {course.title}: Week {week}
        </h1>
        <p className="type-caption text-ink-subtle">
          From NPTEL&apos;s <a href={course.nptelUrl}>{course.title}</a>, {course.instructor}, {course.institute}.
        </p>
      </header>
      <Practice questions={practice} />
    </main>
  );
}
