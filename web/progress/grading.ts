import { grade, type Response } from "@drillbook/schema/grade";

import type { QuestionRow } from "@/lib/queries.ts";
import { responseOf } from "@/lib/responses.ts";
import { gradable } from "@/lib/week.tsx";

export const isCorrect = (q: Pick<QuestionRow, "type" | "answer">, response: Response) => grade(gradable(q), response);

/** A mock's answered questions, graded, with its score. `answers` is keyed by question number. */
export function gradeMock(rows: QuestionRow[], answers: Record<string, string>) {
  const graded = rows.flatMap((r) => {
    const q = gradable(r);
    const response = responseOf(q, answers[String(r.num)]);
    return response === undefined ? [] : [{ questionId: r.id, response, correct: grade(q, response), marks: r.marks }];
  });
  const score = graded.reduce((n, g) => n + (g.correct ? g.marks : 0), 0);
  const maxScore = rows.reduce((n, r) => n + r.marks, 0);
  return { graded, score, maxScore };
}
