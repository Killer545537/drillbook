import { and, asc, count, desc, eq, sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { notFound } from "next/navigation";

import { db } from "../db/index.ts";
import { courses } from "../db/schema/courses.ts";
import { questions } from "../db/schema/questions.ts";
import { route } from "./route.ts";
import { MATCH_END, MATCH_START, SEARCH_LIMIT, snippetRuns, TS_CONFIG } from "./search.ts";
import { traced } from "./trace.ts";

// A question is live while at least one run still includes it (see seenInRuns in db/schema/questions.ts).
export const live = sql`cardinality(${questions.seenInRuns}) > 0`;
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

export type CourseDetail = NonNullable<Awaited<ReturnType<typeof getCourse>>>;

/** A course's live question count across all weeks. */
export const courseTotal = (course: CourseDetail) => course.weekStats.reduce((n, w) => n + w.total, 0);

/** One course for a page: a 404 when the id matches no course. */
export async function requireCourse(id: string) {
  const course = await getCourse(id);
  if (course === undefined) notFound();
  return course;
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

/** generateStaticParams for course pages. */
export async function courseParams() {
  return (await listCourses()).map((c) => ({ course: c.id }));
}

/** generateStaticParams for a week's pages. */
export async function weekParams() {
  return (await allWeeks()).map((w) => ({ course: w.course, week: String(w.week) }));
}

export const courseHref = (courseId: string) => route(`/courses/${courseId}`);
export const practiceHref = (courseId: string, week: number) => route(`/courses/${courseId}/week/${week}/practice`);
export const mockHref = (courseId: string, week: number) => route(`/courses/${courseId}/week/${week}/mock`);

const HEADLINE = `StartSel=${MATCH_START}, StopSel=${MATCH_END}, MaxFragments=1, MaxWords=24, MinWords=12, ShortWord=2, FragmentDelimiter=" … "`;
// Figures are left out of the snippet: a hash means nothing to a reader.
const FIGURE_REF = String.raw`!\[[^]]*\]\(asset:[0-9a-f]+\)`;

async function findQuestions(tsQuery: string) {
  const config = sql.raw(`'${TS_CONFIG}'`);
  const query = sql`to_tsquery(${config}, ${tsQuery})`;
  const rows = await db
    .select({
      id: questions.id,
      courseId: questions.courseId,
      courseTitle: courses.title,
      week: questions.week,
      num: questions.num,
      headline: sql<string>`ts_headline(${config}, regexp_replace(${questions.stemMd}, ${FIGURE_REF}, '', 'g'), ${query}, ${HEADLINE})`,
      // For a question that matches only in an option or explanation: a snippet from those instead.
      rest: sql<string>`ts_headline(${config}, regexp_replace(concat_ws(' ', (select string_agg(o->>'md', ' ') from jsonb_array_elements(${questions.options}) o), ${questions.explanationOfficial}, ${questions.explanationGenerated}), ${FIGURE_REF}, '', 'g'), ${query}, ${HEADLINE})`,
    })
    .from(questions)
    .innerJoin(courses, eq(courses.id, questions.courseId))
    .where(and(live, sql`${questions.search} @@ ${query}`))
    .orderBy(
      desc(sql`ts_rank(${questions.search}, ${query})`),
      asc(courses.title),
      asc(questions.week),
      asc(questions.num),
    )
    .limit(SEARCH_LIMIT);
  return rows.map((r) => ({
    id: r.id,
    courseTitle: r.courseTitle,
    week: r.week,
    num: r.num,
    snippet: snippetRuns(!r.headline.includes(MATCH_START) && r.rest.includes(MATCH_START) ? r.rest : r.headline),
    // Opens the practice week at this question.
    href: route(`${practiceHref(r.courseId, r.week)}?q=${r.num}`),
  }));
}

/** Live questions matching a tsquery string from toTsQuery (lib/search.ts), best match first, with a snippet of
 * the stem. Keyed by that normalized string, so "Graph " and "graph" share one cache entry. */
export async function searchQuestions(tsQuery: string) {
  "use cache";
  cacheFor("courses");
  // The word count, not the words: search text is whatever someone typed.
  const attributes = { "search.terms": tsQuery.split(" & ").length };
  const hits = await traced("searchQuestions", attributes, async (span) => {
    const found = await findQuestions(tsQuery);
    span.setAttribute("search.results", found.length);
    return found;
  });
  return hits;
}
