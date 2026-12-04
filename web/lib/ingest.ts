import { createHash } from "node:crypto";

import { type Question, Week } from "@drillbook/schema";
import { and, eq, notInArray, type SQL, sql } from "drizzle-orm";

import type { Db } from "../db/index.ts";
import { assets } from "../db/schema/assets.ts";
import { courseRuns } from "../db/schema/courses.ts";
import { questions } from "../db/schema/questions.ts";
import { sources } from "../db/schema/sources.ts";
import { TS_CONFIG } from "./search.ts";
import { traced } from "./trace.ts";

// `search` is computed in SQL (searchDocument below).
type QuestionRow = Omit<typeof questions.$inferInsert, "search"> & { contentHash: string; search: SQL };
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
  // Follows the explanations and the figures' transcriptions, which can change without the content hash changing.
  search: "search",
} as const;
const columns = Object.values(MUTABLE);
const excluded = sql.raw(`(${columns.map((c) => `excluded.${c}`).join(", ")})`);
const current = sql.raw(`(${columns.map((c) => `questions.${c}`).join(", ")})`);
const takeExcluded = Object.fromEntries(Object.entries(MUTABLE).map(([key, c]) => [key, sql.raw(`excluded.${c}`)]));
const inRun = (run: string): SQL => sql`${run} = any(${questions.seenInRuns})`;

const FIGURE = /!\[[^\]]*\]\(asset:([0-9a-f]{64})\)/gu;
const config = sql.raw(`'${TS_CONFIG}'`);

const weighted = (text: string, weight: "A" | "B" | "C") => sql`setweight(to_tsvector(${config}, ${text}), ${weight})`;

/** A question's full-text document: each figure is replaced by its transcription, so a diagram's description and a
 * screenshot's code are searchable where they appear. The stem ranks highest, then options, then explanations. */
function searchDocument(q: Question, figures: Week["assets"]): SQL {
  const text = (...mds: (string | null)[]) =>
    mds
      .filter((md) => typeof md === "string")
      .map((md) => md.replaceAll(FIGURE, (_, sha: string) => ` ${figures[sha]?.text ?? ""} `))
      .join("\n");
  const stem = weighted(text(q.stem), "A");
  const options = weighted(text(...(q.options ?? []).map((o) => o.md)), "B");
  const explanations = weighted(text(q.explanation.official, q.explanation.generated), "C");
  return sql`${stem} || ${options} || ${explanations}`;
}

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

/** Where a pushed week came from, recorded in `sources`. `just seed`'s hand-written evals have none. */
export type Source = { pdfSha256: string | null; parserVersion: number };

/** Write one validated week in a single transaction, with its source if given. */
async function writeWeek(db: Db, week: Week, source?: Source) {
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
    search: searchDocument(q, week.assets),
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
  const rest = [
    ...(assetRows.length > 0 ? [upsertAssets(db, assetRows)] : []),
    ...(source === undefined ? [] : [db.insert(sources).values({ runId: run, week: week.week, ...source })]),
  ];
  // neon-http runs a batch as one transaction.
  const [changed, retired] = await db.batch([upsert, retire, ...rest]);
  return {
    courseId,
    inserted: changed.filter((r) => r.inserted).length,
    updated: changed.filter((r) => !r.inserted).length,
    retired: retired.length,
  };
}

/** Validate one week and write it. Shared by `just seed` and POST /api/ingest. */
export async function upsertWeek(db: Db, input: unknown, source?: Source) {
  const week = Week.parse(input);
  const attributes = {
    "course.run": week.course,
    "course.week": week.week,
    "questions.count": week.questions.length,
    "assets.count": Object.keys(week.assets).length,
  };
  const written = await traced("upsertWeek", attributes, async (span) => {
    const result = await writeWeek(db, week, source);
    span.setAttributes({
      "course.id": result.courseId,
      "questions.inserted": result.inserted,
      "questions.updated": result.updated,
      "questions.retired": result.retired,
    });
    return result;
  });
  return written;
}
