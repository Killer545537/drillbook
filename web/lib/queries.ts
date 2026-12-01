import { and, asc, count, eq, sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";

import { db } from "../db/index.ts";
import { courses } from "../db/schema/courses.ts";
import { questions } from "../db/schema/questions.ts";
import { route } from "./route.ts";

// A question is live while at least one run still includes it (see seenInRuns in db/schema/questions.ts).
const live = sql`cardinality(${questions.seenInRuns}) > 0`;
const ofType = (type: string) => sql<number>`count(*) filter (where ${questions.type} = ${type})`.mapWith(Number);

// Course content only changes when a week is ingested, so reads are cached and tagged: `courses` for anything
// listing every course, `course:<id>` for one course. Ingest revalidates both; cacheLife("days") bounds staleness
// for writes that bypass Next (`just seed`, which can't call revalidateTag).
function cacheFor(...tags: string[]) {
  cacheLife("days");
  cacheTag(...tags);
}

/** Every course with its live question count, for the course library. */
export async function listCourses() {
  "use cache";
  cacheFor("courses");
  const rows = await db
    .select({
      id: courses.id,
      title: courses.title,
      discipline: courses.discipline,
      weeks: courses.weeks,
      questions: count(questions.id),
    })
    .from(courses)
    .leftJoin(questions, and(eq(questions.courseId, courses.id), live))
    .groupBy(courses.id)
    .orderBy(asc(courses.title));
  return rows;
}

/** One course row. */
export async function courseById(id: string) {
  "use cache";
  cacheFor(`course:${id}`);
  const course = await db.query.courses.findFirst({ where: eq(courses.id, id) });
  return course;
}

/** One course, its weeks that have questions, and its question-type breakdown. */
export async function getCourse(id: string) {
  "use cache";
  cacheFor(`course:${id}`);
  const [course, weekStats] = await Promise.all([
    courseById(id),
    db
      .select({
        week: questions.week,
        total: count(),
        mcq: ofType("mcq"),
        msq: ofType("msq"),
        numeric: ofType("numeric"),
      })
      .from(questions)
      .where(and(eq(questions.courseId, id), live))
      .groupBy(questions.week)
      .orderBy(asc(questions.week)),
  ]);
  return course === undefined ? undefined : { ...course, weekStats };
}

/** The first practisable week across the library, for links that need somewhere to land. */
export async function firstWeek() {
  "use cache";
  cacheFor("courses");
  const [first] = await db
    .select({ courseId: questions.courseId, week: questions.week })
    .from(questions)
    .where(live)
    .orderBy(asc(questions.courseId), asc(questions.week))
    .limit(1);
  return first;
}

/** A week's live questions in order. */
export async function weekQuestions(courseId: string, week: number) {
  "use cache";
  cacheFor(`course:${courseId}`);
  const rows = await db
    .select()
    .from(questions)
    .where(and(eq(questions.courseId, courseId), eq(questions.week, week), live))
    .orderBy(asc(questions.num));
  return rows;
}

export type QuestionRow = typeof questions.$inferSelect;

/** Every course and week with live questions, for generateStaticParams. */
export async function allWeeks() {
  "use cache";
  cacheFor("courses");
  const rows = await db
    .selectDistinct({ course: questions.courseId, week: questions.week })
    .from(questions)
    .where(live)
    .orderBy(asc(questions.courseId), asc(questions.week));
  return rows;
}

export const courseHref = (courseId: string) => route(`/courses/${courseId}`);
export const practiceHref = (courseId: string, week: number) => route(`/courses/${courseId}/week/${week}/practice`);
export const mockHref = (courseId: string, week: number) => route(`/courses/${courseId}/week/${week}/mock`);
