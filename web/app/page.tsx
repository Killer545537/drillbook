import { asc, eq, sql } from "drizzle-orm";
import Link from "next/link";
import { connection } from "next/server";

import { db } from "@/db/index.ts";
import { courses, questions } from "@/db/schema.ts";

// ponytail: a plain list of practisable weeks until the course library screen (step 9) replaces it.
export default async function Home() {
  // Read the database per request, not at build time.
  await connection();
  const weeks = await db
    .selectDistinct({ courseId: questions.courseId, title: courses.title, week: questions.week })
    .from(questions)
    .innerJoin(courses, eq(courses.id, questions.courseId))
    .where(sql`cardinality(${questions.seenInRuns}) > 0`)
    .orderBy(asc(courses.title), asc(questions.week));

  return (
    <main className="mx-auto grid max-w-2xl gap-6 p-8">
      <h1 className="text-2xl font-semibold">Drillbook</h1>
      <ul className="grid gap-2">
        {weeks.map((w) => (
          <li key={`${w.courseId}/${w.week}`}>
            <Link href={`/courses/${w.courseId}/week/${w.week}/practice`} className="underline">
              {w.title}: Week {w.week}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
