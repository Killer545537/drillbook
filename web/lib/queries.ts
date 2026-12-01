import { and, asc, count, eq, sql } from "drizzle-orm";
import { cache } from "react";

import { db } from "../db/index.ts";
import { courses, questions } from "../db/schema.ts";

// A question is live while at least one run still includes it (see seenInRuns in db/schema.ts).
const live = sql`cardinality(${questions.seenInRuns}) > 0`;
const ofType = (type: string) => sql<number>`count(*) filter (where ${questions.type} = ${type})`.mapWith(Number);

/** Every course with its live question count, for the course library. */
export function listCourses() {
  return db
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
}

/** One course row; cached per request so a page and its metadata share the lookup. */
export const courseById = cache((id: string) => db.query.courses.findFirst({ where: eq(courses.id, id) }));

/** One course, its weeks that have questions, and its question-type breakdown. Cached per request. */
export const getCourse = cache(async (id: string) => {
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
});

/** The first practisable week across the library, for links that need somewhere to land. */
export async function firstWeek() {
  const [first] = await db
    .select({ courseId: questions.courseId, week: questions.week })
    .from(questions)
    .where(live)
    .orderBy(asc(questions.courseId), asc(questions.week))
    .limit(1);
  return first;
}

/** A week's live questions in order. */
export function weekQuestions(courseId: string, week: number) {
  return db
    .select()
    .from(questions)
    .where(and(eq(questions.courseId, courseId), eq(questions.week, week), live))
    .orderBy(asc(questions.num));
}

export type QuestionRow = typeof questions.$inferSelect;

export const practiceHref = (courseId: string, week: number) => `/courses/${courseId}/week/${week}/practice`;
export const mockHref = (courseId: string, week: number) => `/courses/${courseId}/week/${week}/mock`;
