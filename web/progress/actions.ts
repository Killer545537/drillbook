"use server";

import { grade } from "@drillbook/schema/grade";
import { and, eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db/index.ts";
import { questions } from "@/db/schema/questions.ts";
import { live, weekQuestions } from "@/lib/queries.ts";
import { responseOf } from "@/lib/responses.ts";
import { gradable } from "@/lib/week.tsx";

import { currentUserId } from "./queries.ts";
import { saveGraded } from "./save.ts";

// Both actions take input straight from the browser, so they validate it and grade on the server. A guest's call
// does nothing: guests practise without anything being saved.

const CheckedAnswer = z.object({
  questionId: z.number().int().positive(),
  response: z.union([z.string().max(16), z.array(z.string().max(16)).max(26), z.number().int()]),
  // Where it was checked: a week's practice, or a review session over the questions due today.
  mode: z.enum(["practice", "review"]),
});

/** Records one answer checked in practice or review for the signed-in learner. Ignores a question that is no longer
 * live. */
export async function recordAnswer(input: z.input<typeof CheckedAnswer>) {
  const { questionId, response, mode } = CheckedAnswer.parse(input);
  const userId = await currentUserId();
  if (userId === undefined) return;
  const [q] = await db
    .select({ type: questions.type, answer: questions.answer })
    .from(questions)
    .where(and(eq(questions.id, questionId), live));
  if (q === undefined) return;
  await saveGraded(userId, [{ questionId, response, correct: grade(gradable(q), response) }], mode);
}

const MockSubmission = z.object({
  courseId: z.string().max(64),
  week: z.number().int().min(0).max(99),
  // The results URL's q<num> values, keyed by question number.
  answers: z.record(z.string().regex(/^\d{1,3}$/u), z.string().max(128)),
  seconds: z
    .number()
    .int()
    .min(0)
    .max(24 * 60 * 60),
});

/** Grades a submitted mock and saves it with one attempt per answered question, for the signed-in learner. */
export async function submitMock(input: z.input<typeof MockSubmission>) {
  const { courseId, week, answers, seconds } = MockSubmission.parse(input);
  const userId = await currentUserId();
  if (userId === undefined) return;
  const rows = await weekQuestions(courseId, week);
  if (rows.length === 0) return;
  const graded = rows.flatMap((r) => {
    const q = gradable(r);
    const response = responseOf(q, answers[String(r.num)]);
    return response === undefined ? [] : [{ questionId: r.id, response, correct: grade(q, response), marks: r.marks }];
  });
  const score = graded.reduce((n, g) => n + (g.correct ? g.marks : 0), 0);
  const maxScore = rows.reduce((n, r) => n + r.marks, 0);
  await saveGraded(userId, graded, { courseId, week, seconds, score, maxScore });
}
