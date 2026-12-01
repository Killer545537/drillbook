// Grading for practice (in the browser) and mocks (in a Server Action). Kept apart from questions.ts so the
// browser bundle doesn't pull in Zod.

export type Gradable =
  | { type: "mcq"; answer: string }
  | { type: "msq"; answer: readonly string[] }
  | { type: "numeric"; answer: number };

export type Response = string | readonly string[] | number;

/** MCQ: exact key. MSQ: same set of keys, no partial credit. Numeric: exact integer. */
export function grade(question: Gradable, response: Response): boolean {
  if (question.type !== "msq") return response === question.answer;
  if (typeof response !== "object") return false;
  const given = new Set(response);
  return given.size === question.answer.length && question.answer.every((key) => given.has(key));
}
