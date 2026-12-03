import { connection } from "next/server";

import { CourseCredit } from "@/components/courses/course-credit.tsx";
import { toPracticeQuestion } from "@/components/practice/practice-week.tsx";
import type { PracticeQuestion } from "@/components/practice/practice.tsx";
import { loadWeek } from "@/lib/week.tsx";
import { ledger } from "@/progress/queries.ts";

import { isDueToday } from "./ledger-items.tsx";

const weekKey = (r: { courseId: string; week: number }) => `${r.courseId}/${r.week}`;

/** The signed-in learner's questions due today, soonest due first, ready for Practice; null for a guest. They can
 * span courses and weeks, so each carries where it comes from and its course's licence credit. Request-time: call it
 * inside Suspense. */
export async function dueQuestions(): Promise<PracticeQuestion[] | null> {
  const rows = await ledger();
  if (rows === null) return null;
  // What is due today depends on the request's clock, not the prefetched App Shell's.
  await connection();
  const now = Date.now();
  const due = rows.filter((r) => isDueToday(r.due, now));
  // Each week once, through the cached week reads practice uses, for the full questions and the course credit.
  const weeks = new Map(due.map((r) => [weekKey(r), r]));
  const loaded = new Map(
    await Promise.all([...weeks].map(async ([key, r]) => [key, await loadWeek(r.courseId, r.week)] as const)),
  );
  return due.flatMap((r) => {
    const week = loaded.get(weekKey(r));
    const row = week?.rows.find((q) => q.id === r.questionId);
    if (week === undefined || week === null || row === undefined) return [];
    return [
      Object.assign(toPracticeQuestion(row, week), {
        origin: `${week.course.title} · Week ${r.week} · Q${r.num}`,
        credit: <CourseCredit course={week.course} />,
      }),
    ];
  });
}
