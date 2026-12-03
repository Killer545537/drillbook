import { and, count, countDistinct, desc, eq, max, sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";

import { getSession, getViewer } from "@/auth/server.ts";
import { db } from "@/db/index.ts";
import { courses } from "@/db/schema/courses.ts";
import { attempts, mockSessions, reviewState } from "@/db/schema/progress.ts";
import { questions } from "@/db/schema/questions.ts";
import { live } from "@/lib/queries.ts";

// A learner's progress, cached per user on the server and tagged so a recorded answer refreshes it at once
// (updateTag in ./actions.ts). Each exported reader resolves the session first and returns null for a guest; the
// cached functions take the user id and stay unexported, so no caller can ask for someone else's progress.
// Reading the session makes a component request-time: render these inside Suspense.

export const progressTag = (userId: string) => `progress:${userId}`;

function cacheFor(userId: string) {
  cacheLife("hours");
  cacheTag(progressTag(userId));
}

/** The signed-in learner's id, or undefined for a guest, read fresh: for the Server Actions that save answers. */
export async function currentUserId() {
  return (await getSession())?.user.id;
}

async function signedIn<T>(read: (userId: string) => Promise<T>) {
  const viewer = await getViewer();
  return viewer === null ? null : read(viewer.id);
}

// Study days are counted in Indian time, where NPTEL's learners are.
const STUDY_DAY = sql<string>`to_char(${attempts.createdAt} at time zone 'UTC' at time zone 'Asia/Kolkata', 'YYYY-MM-DD')`;

async function courseProgressFor(userId: string, courseId: string) {
  "use cache";
  cacheFor(userId);
  const mine = and(eq(attempts.userId, userId), eq(questions.courseId, courseId), live);
  const [latest, [totals], reviews, [best]] = await Promise.all([
    // Each question's most recent answer.
    db
      .selectDistinctOn([attempts.questionId], { week: questions.week, num: questions.num, correct: attempts.correct })
      .from(attempts)
      .innerJoin(questions, eq(questions.id, attempts.questionId))
      .where(mine)
      .orderBy(attempts.questionId, desc(attempts.createdAt)),
    db
      .select({ answered: count(), correct: count(sql`case when ${attempts.correct} then 1 end`) })
      .from(attempts)
      .innerJoin(questions, eq(questions.id, attempts.questionId))
      .where(mine),
    db
      .select({ due: reviewState.due })
      .from(reviewState)
      .innerJoin(questions, eq(questions.id, reviewState.questionId))
      .where(and(eq(reviewState.userId, userId), eq(questions.courseId, courseId), live)),
    db
      .select({ score: mockSessions.score, maxScore: mockSessions.maxScore })
      .from(mockSessions)
      .where(and(eq(mockSessions.userId, userId), eq(mockSessions.courseId, courseId)))
      .orderBy(desc(sql`${mockSessions.score} / nullif(${mockSessions.maxScore}, 0)`))
      .limit(1),
  ]);
  return { latest, answered: totals?.answered ?? 0, correct: totals?.correct ?? 0, reviews, best };
}

/** One course: each question's latest result, answer totals, review due dates and the best mock score. */
export const courseProgress = (courseId: string) => signedIn((userId) => courseProgressFor(userId, courseId));

async function practisedByCourseFor(userId: string) {
  "use cache";
  cacheFor(userId);
  const rows = await db
    .select({ courseId: questions.courseId, practised: countDistinct(attempts.questionId) })
    .from(attempts)
    .innerJoin(questions, eq(questions.id, attempts.questionId))
    .where(and(eq(attempts.userId, userId), live))
    .groupBy(questions.courseId);
  return Object.fromEntries(rows.map((r) => [r.courseId, r.practised]));
}

/** How many live questions the learner has answered in each course they've started, by course id. */
export const practisedByCourse = () => signedIn(practisedByCourseFor);

async function weekMocksFor(userId: string, courseId: string, week: number) {
  "use cache";
  cacheFor(userId);
  const rows = await db
    .select({
      id: mockSessions.id,
      score: mockSessions.score,
      maxScore: mockSessions.maxScore,
      seconds: mockSessions.seconds,
      submittedAt: mockSessions.submittedAt,
    })
    .from(mockSessions)
    .where(and(eq(mockSessions.userId, userId), eq(mockSessions.courseId, courseId), eq(mockSessions.week, week)))
    .orderBy(desc(mockSessions.submittedAt))
    .limit(5);
  return rows;
}

/** The learner's latest mocks of one week, newest first. */
export const weekMocks = (courseId: string, week: number) => signedIn((userId) => weekMocksFor(userId, courseId, week));

async function bestMocksFor(userId: string) {
  "use cache";
  cacheFor(userId);
  // Each course week's best mock, ranked by score over maximum.
  const rows = await db
    .selectDistinctOn([mockSessions.courseId, mockSessions.week], {
      courseId: mockSessions.courseId,
      week: mockSessions.week,
      score: mockSessions.score,
      maxScore: mockSessions.maxScore,
    })
    .from(mockSessions)
    .where(eq(mockSessions.userId, userId))
    .orderBy(
      mockSessions.courseId,
      mockSessions.week,
      desc(sql`${mockSessions.score} / nullif(${mockSessions.maxScore}, 0)`),
    );
  return rows;
}

/** The learner's best mock score in every course week they've taken one. */
export const bestMocks = () => signedIn(bestMocksFor);

async function ledgerFor(userId: string) {
  "use cache";
  cacheFor(userId);
  const last = db
    .select({ answer: attempts.answer, correct: attempts.correct })
    .from(attempts)
    .where(and(eq(attempts.userId, userId), eq(attempts.questionId, reviewState.questionId)))
    .orderBy(desc(attempts.createdAt))
    .limit(1);
  const rows = await db
    .select({
      questionId: reviewState.questionId,
      due: reviewState.due,
      lapses: reviewState.lapses,
      courseId: questions.courseId,
      courseTitle: courses.title,
      week: questions.week,
      num: questions.num,
      type: questions.type,
      answer: questions.answer,
      stemMd: questions.stemMd,
      // The latest attempt as { answer, correct }.
      last: sql<{ answer: unknown; correct: boolean } | null>`(select to_jsonb(l) from (${last}) l)`,
    })
    .from(reviewState)
    .innerJoin(questions, eq(questions.id, reviewState.questionId))
    .innerJoin(courses, eq(courses.id, questions.courseId))
    .where(and(eq(reviewState.userId, userId), live))
    .orderBy(reviewState.due);
  return rows;
}

/** Every question the learner has missed, soonest due first, with their last answer. */
export const ledger = () => signedIn(ledgerFor);

// Plain functions, not async: they return query builders for profileStatsFor to run together.
/** Courses with any answer, most recently studied first. */
const startedCoursesQuery = (userId: string) =>
  db
    .select({ id: courses.id, title: courses.title, practised: countDistinct(attempts.questionId) })
    .from(attempts)
    .innerJoin(questions, eq(questions.id, attempts.questionId))
    .innerJoin(courses, eq(courses.id, questions.courseId))
    .where(eq(attempts.userId, userId))
    .groupBy(courses.id, courses.title)
    .orderBy(desc(max(attempts.createdAt)))
    .limit(4);

/** The latest mocks, newest first. */
const recentMocksQuery = (userId: string) =>
  db
    .select({
      id: mockSessions.id,
      courseTitle: courses.title,
      week: mockSessions.week,
      score: mockSessions.score,
      maxScore: mockSessions.maxScore,
      submittedAt: mockSessions.submittedAt,
    })
    .from(mockSessions)
    .innerJoin(courses, eq(courses.id, mockSessions.courseId))
    .where(eq(mockSessions.userId, userId))
    .orderBy(desc(mockSessions.submittedAt))
    .limit(5);

async function profileStatsFor(userId: string) {
  "use cache";
  cacheFor(userId);
  const [[totals], [mocks], days, started, recentMocks] = await Promise.all([
    db
      .select({
        practised: countDistinct(attempts.questionId),
        answered: count(),
        correct: count(sql`case when ${attempts.correct} then 1 end`),
        courses: countDistinct(questions.courseId),
      })
      .from(attempts)
      .innerJoin(questions, eq(questions.id, attempts.questionId))
      .where(eq(attempts.userId, userId)),
    db
      .select({ taken: count(), last: max(mockSessions.submittedAt) })
      .from(mockSessions)
      .where(eq(mockSessions.userId, userId)),
    db
      .selectDistinct({ day: STUDY_DAY })
      .from(attempts)
      .where(and(eq(attempts.userId, userId), sql`${attempts.createdAt} > now() - interval '84 days'`)),
    startedCoursesQuery(userId),
    recentMocksQuery(userId),
  ]);
  return {
    practised: totals?.practised ?? 0,
    answered: totals?.answered ?? 0,
    correct: totals?.correct ?? 0,
    courses: totals?.courses ?? 0,
    mocks: mocks?.taken ?? 0,
    days: days.map((d) => d.day),
    started,
    recentMocks,
  };
}

/** Totals across every course, the days (YYYY-MM-DD, Indian time) with an answer in the last 84, the courses
 * most recently studied and the latest mocks. */
export const profileStats = () => signedIn(profileStatsFor);
