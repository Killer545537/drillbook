import { createHash } from "node:crypto";

import { type Question, Week } from "@drillbook/schema";
import { and, eq, notInArray, type SQL, sql } from "drizzle-orm";

import type { Db } from "../db/index.ts";
import { assets } from "../db/schema/assets.ts";
import { courseRuns } from "../db/schema/courses.ts";
import { attempts } from "../db/schema/progress.ts";
import { questions } from "../db/schema/questions.ts";

type QuestionRow = typeof questions.$inferInsert & { contentHash: string };
type AssetRow = typeof assets.$inferInsert;

export const contentHash = (courseId: string, q: Question) =>
  createHash("sha256")
    .update(JSON.stringify([courseId, q.type, q.stem, q.options]))
    .digest("hex");

// Columns an ingest may change on an existing question; everything else is fixed by its content hash.
const MUTABLE = {
  week: "week",
  num: "num",
  marks: "marks",
  answer: "answer",
  explanationOfficial: "explanation_official",
  explanationGenerated: "explanation_generated",
  sourcePage: "source_page",
} as const;
const columns = Object.values(MUTABLE);
const excluded = sql.raw(`(${columns.map((c) => `excluded.${c}`).join(", ")})`);
const current = sql.raw(`(${columns.map((c) => `questions.${c}`).join(", ")})`);
const takeExcluded = Object.fromEntries(Object.entries(MUTABLE).map(([key, c]) => [key, sql.raw(`excluded.${c}`)]));
const inRun = (run: string): SQL => sql`${run} = any(${questions.seenInRuns})`;

/** Insert new questions; update existing ones only when something changed, so a repeat ingest touches nothing. */
const upsertQuestions = (db: Db, run: string, rows: QuestionRow[]) =>
  db
    .insert(questions)
    .values(rows)
    .onConflictDoUpdate({
      target: questions.contentHash,
      set: {
        ...takeExcluded,
        seenInRuns: sql`case when ${inRun(run)} then ${questions.seenInRuns} else array_append(${questions.seenInRuns}, ${run}) end`,
      },
      setWhere: sql`${current} is distinct from ${excluded} or not ${inRun(run)}`,
    })
    .returning({ inserted: sql<boolean>`xmax = 0` });

/** Questions this run used to have in this week but no longer does (a re-parse dropped or rewrote them). */
const retireMissing = (db: Db, run: string, courseId: string, week: number, keep: string[]) =>
  db
    .update(questions)
    .set({ seenInRuns: sql`array_remove(${questions.seenInRuns}, ${run})` })
    .where(
      and(
        eq(questions.courseId, courseId),
        eq(questions.week, week),
        inRun(run),
        notInArray(questions.contentHash, keep),
      ),
    )
    .returning({ id: questions.id });

// grade() in SQL: two-way jsonb containment is exact match for an MCQ key or a number, and set equality for an MSQ
// array (a scalar answer never matches an array key, or the other way round, because both directions must hold).
const graded = sql`(${attempts.answer} @> ${questions.answer} and ${questions.answer} @> ${attempts.answer})`;

/** Re-grades the week's attempts against its current keys, so a corrected key corrects past answers. Touches only
 * attempts whose result changes, so a repeat ingest updates nothing. */
const regrade = (db: Db, courseId: string, week: number) =>
  db
    .update(attempts)
    .set({ correct: graded })
    .from(questions)
    .where(
      and(
        eq(attempts.questionId, questions.id),
        eq(questions.courseId, courseId),
        eq(questions.week, week),
        sql`${attempts.correct} is distinct from ${graded}`,
      ),
    )
    .returning({ id: attempts.id });

const upsertAssets = (db: Db, rows: AssetRow[]) =>
  db
    .insert(assets)
    .values(rows)
    .onConflictDoUpdate({
      target: assets.sha256,
      set: {
        kind: sql`excluded.kind`,
        text: sql`excluded.text`,
        width: sql`excluded.width`,
        height: sql`excluded.height`,
      },
    });

const assetRowsOf = (week: Week): AssetRow[] =>
  Object.entries(week.assets).map(([sha256, a]) => ({ sha256, kind: a.kind, text: a.text, width: a.w, height: a.h }));

/** Validate one week and write it in a single transaction. Shared by `just seed` and POST /api/ingest. */
export async function upsertWeek(db: Db, input: unknown) {
  const week = Week.parse(input);
  const run = week.course;
  const [found] = await db.select({ courseId: courseRuns.courseId }).from(courseRuns).where(eq(courseRuns.id, run));
  if (found === undefined) throw new Error(`unknown run ${run}: add it to web/db/courses.ts and run just seed`);
  const { courseId } = found;

  const rows: QuestionRow[] = week.questions.map((q) => ({
    courseId,
    week: week.week,
    num: q.num,
    type: q.type,
    marks: q.marks,
    stemMd: q.stem,
    options: q.options,
    answer: q.answer,
    explanationOfficial: q.explanation.official,
    explanationGenerated: q.explanation.generated,
    sourcePage: q.sourcePage,
    contentHash: contentHash(courseId, q),
    seenInRuns: [run],
  }));
  const assetRows = assetRowsOf(week);

  const upsert = upsertQuestions(db, run, rows);
  const retire = retireMissing(
    db,
    run,
    courseId,
    week.week,
    rows.map((r) => r.contentHash),
  );
  // neon-http runs a batch as one transaction. Re-grading runs after the upsert, so it sees the new keys.
  const regraded = regrade(db, courseId, week.week);
  const [changed, retired, corrected] =
    assetRows.length > 0
      ? await db.batch([upsert, retire, regraded, upsertAssets(db, assetRows)])
      : await db.batch([upsert, retire, regraded]);
  return {
    inserted: changed.filter((r) => r.inserted).length,
    updated: changed.filter((r) => !r.inserted).length,
    retired: retired.length,
    regraded: corrected.length,
  };
}
