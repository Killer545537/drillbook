// Server-side loading for a practisable week: rows, course credit, and markdown renderers with images resolved.
import type { Gradable } from "@drillbook/schema/grade";
import { eq, inArray } from "drizzle-orm";

import { db } from "../db/index.ts";
import { assets, courses } from "../db/schema.ts";
import { assetRefs, type ImageInfo, Md, MdInline, withImageInfo } from "./markdown.tsx";
import { type QuestionRow, weekQuestions } from "./queries.ts";

export function gradable({ type, answer }: QuestionRow): Gradable {
  if (type === "msq" && Array.isArray(answer)) return { type, answer };
  if (type === "mcq" && typeof answer === "string") return { type, answer };
  if (type === "numeric" && typeof answer === "number") return { type, answer };
  throw new Error(`a ${type} question has the answer ${JSON.stringify(answer)}`);
}

async function loadImages(rows: QuestionRow[]) {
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

/** Parse the [week] route segment; undefined when it isn't a whole number. */
export function parseWeek(param: string) {
  const week = Number(param);
  return Number.isInteger(week) ? week : undefined;
}

export async function loadWeek(courseId: string, week: number) {
  const [course, rows] = await Promise.all([
    db.query.courses.findFirst({ where: eq(courses.id, courseId) }),
    weekQuestions(courseId, week),
  ]);
  if (course === undefined || rows.length === 0) return null;
  const images = await loadImages(rows);
  const md = (text: string | null) => (text === null ? null : <Md>{withImageInfo(text, images)}</Md>);
  const inline = (text: string) => <MdInline>{withImageInfo(text, images)}</MdInline>;
  return { course, rows, md, inline };
}

export const TYPE_LABEL = { mcq: "MCQ", msq: "MSQ", numeric: "Numerical" } as const;
