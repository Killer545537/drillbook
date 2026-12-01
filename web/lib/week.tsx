// Server-side loading for a practisable week: rows, course credit, and markdown renderers with images resolved.
import type { Gradable } from "@drillbook/schema/grade";
import { inArray } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { notFound } from "next/navigation";

import { db } from "../db/index.ts";
import { assets } from "../db/schema/assets.ts";
import { assetRefs, type ImageInfo, Md, MdInline, withImageInfo } from "./markdown.tsx";
import { courseById, type QuestionRow, weekQuestions } from "./queries.ts";

export function gradable({ type, answer }: Pick<QuestionRow, "type" | "answer">): Gradable {
  if (type === "msq" && Array.isArray(answer)) return { type, answer };
  if (type === "mcq" && typeof answer === "string") return { type, answer };
  if (type === "numeric" && typeof answer === "number") return { type, answer };
  throw new Error(`a ${type} question has the answer ${JSON.stringify(answer)}`);
}

async function loadImages(texts: string[]) {
  const shas = [...new Set(texts.flatMap((t) => assetRefs(t)))].toSorted();
  if (shas.length === 0) return new Map<string, ImageInfo>();
  return new Map((await assetsBySha(shas)).map((a) => [a.sha256, a]));
}

/** Markdown renderers for these texts, with their `asset:` images resolved. */
export async function markdownFor(texts: string[]) {
  const images = await loadImages(texts);
  const md = (text: string | null) => (text === null ? null : <Md>{withImageInfo(text, images)}</Md>);
  const inline = (text: string) => <MdInline>{withImageInfo(text, images)}</MdInline>;
  return { md, inline };
}

/** Asset rows never change: the key is the hash of the image bytes. */
async function assetsBySha(shas: string[]) {
  "use cache";
  cacheLife("max");
  cacheTag("assets");
  const rows = await db.select().from(assets).where(inArray(assets.sha256, shas));
  return rows;
}

/** Parse the [week] route segment; undefined when it isn't a whole number. */
export function parseWeek(param: string) {
  const week = Number(param);
  return Number.isInteger(week) ? week : undefined;
}

export async function loadWeek(courseId: string, week: number) {
  const [course, rows] = await Promise.all([courseById(courseId), weekQuestions(courseId, week)]);
  if (course === undefined || rows.length === 0) return null;
  const texts = rows.flatMap((r) => [
    r.stemMd,
    r.explanationOfficial ?? "",
    r.explanationGenerated ?? "",
    ...(r.options ?? []).map((o) => o.md),
  ]);
  return { course, rows, ...(await markdownFor(texts)) };
}

/** A week for a page, from its route params: a 404 when the week isn't a number or has no live questions. */
export async function requireWeek(courseId: string, weekParam: string) {
  const week = parseWeek(weekParam);
  const loaded = week === undefined ? null : await loadWeek(courseId, week);
  if (week === undefined || loaded === null) notFound();
  return { ...loaded, week };
}

export const TYPE_LABEL = { mcq: "MCQ", msq: "MSQ", numeric: "Numerical" } as const;
