// The questions.json contract: one file per course week. Source of truth for the site and the ingester.
// `pnpm gen` exports it to questions.schema.json and regenerates ingest/src/drill/models.py.
import * as z from "zod";

const markdown = z.string().min(1);
const optionKey = z.string().regex(/^[a-z]$/u);
const sha256 = z.string().regex(/^[0-9a-f]{64}$/u);

export const Option = z.strictObject({ key: optionKey, md: markdown }).meta({ id: "Option" });

export const Explanation = z
  .strictObject({
    official: markdown.nullable().describe("NPTEL's explanation, verbatim. Never edited."),
    generated: markdown.nullable().describe("Drillbook's explanation, shown apart from the official one."),
  })
  .meta({ id: "Explanation" });

const num = z.int().positive();
const marks = z.number().positive();
const stem = markdown;
const choices = z.array(Option).min(2);
const explanation = Explanation;
const sourcePage = z.int().positive().describe("1-based page in the source PDF where the question starts.");

export const McqQuestion = z
  .strictObject({
    num,
    type: z.literal("mcq"),
    marks,
    stem,
    options: choices,
    answer: optionKey,
    explanation,
    sourcePage,
  })
  .meta({ id: "McqQuestion" });

export const MsqQuestion = z
  .strictObject({
    num,
    type: z.literal("msq"),
    marks,
    stem,
    options: choices,
    answer: z.array(optionKey).min(1),
    explanation,
    sourcePage,
  })
  .meta({ id: "MsqQuestion" });

export const NumericQuestion = z
  .strictObject({
    num,
    type: z.literal("numeric"),
    marks,
    stem,
    options: z.null(),
    answer: z.int(),
    explanation,
    sourcePage,
  })
  .meta({ id: "NumericQuestion" });

export const Question = z.discriminatedUnion("type", [McqQuestion, MsqQuestion, NumericQuestion]);

export const Asset = z
  .strictObject({
    kind: z.enum(["text", "diagram", "mixed"]),
    text: markdown.describe("Transcription (text, mixed) or description (diagram)."),
    w: z.int().positive(),
    h: z.int().positive(),
  })
  .meta({ id: "Asset" });

const ASSET_REF = /asset:([0-9a-f]{64})/gu;

// ponytail: cross-field rules live in superRefine, which JSON Schema can't express. The site enforces them at
// /api/ingest; the Python side gets them from the verify stage instead.
export const Week = z
  .strictObject({
    course: z
      .string()
      .regex(/^noc\d{2}_[a-z]+\d+$/u)
      .describe("NPTEL run id, e.g. noc26_cs173."),
    week: z.int().min(0),
    questions: z.array(Question).min(1),
    assets: z.record(sha256, Asset).describe("Image metadata keyed by the SHA-256 of the image bytes."),
  })
  .superRefine((week, ctx) => {
    const seen = new Set<number>();
    week.questions.forEach((q, i) => {
      const at = (...path: (string | number)[]) => ["questions", i, ...path];
      if (seen.has(q.num)) ctx.addIssue({ code: "custom", path: at("num"), message: `duplicate question ${q.num}` });
      seen.add(q.num);

      if (q.type !== "numeric") {
        const keys = q.options.map((o) => o.key);
        if (new Set(keys).size !== keys.length)
          ctx.addIssue({ code: "custom", path: at("options"), message: "duplicate option key" });
        const answer = q.type === "mcq" ? [q.answer] : q.answer;
        if (new Set(answer).size !== answer.length)
          ctx.addIssue({ code: "custom", path: at("answer"), message: "duplicate answer key" });
        for (const key of answer)
          if (!keys.includes(key))
            ctx.addIssue({ code: "custom", path: at("answer"), message: `answer "${key}" is not an option` });
      }

      const texts = [q.stem, q.explanation.official, q.explanation.generated, ...(q.options ?? []).map((o) => o.md)];
      for (const text of texts)
        for (const [, sha] of text?.matchAll(ASSET_REF) ?? [])
          if (sha !== undefined && !(sha in week.assets))
            ctx.addIssue({ code: "custom", path: at(), message: `asset:${sha} has no entry in assets` });
    });
  })
  .meta({ id: "Week", title: "Week" });

export type Week = z.infer<typeof Week>;
export type Question = z.infer<typeof Question>;
