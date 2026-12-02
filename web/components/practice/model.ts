import { type Gradable, grade } from "@drillbook/schema/grade";
import type { ReactNode } from "react";

export type PracticeQuestion = Gradable & {
  id: number;
  num: number;
  marks: number;
  typeLabel: string;
  stem: ReactNode;
  options: { key: string; md: ReactNode }[] | null;
  official: ReactNode;
  generated: ReactNode;
  /** In a review session, where the question comes from ("Course · Week 3 · Q4") and its course's licence credit. */
  origin?: string;
  credit?: ReactNode;
};
export type Mode = "practice" | "review";
export type Answer = { sel: string[]; num: string; checked: boolean };
export type Put = (patch: Partial<Answer>) => void;

export const BLANK: Answer = { sel: [], num: "", checked: false };

export const toResponse = (q: Gradable, a: Answer) => {
  if (q.type === "msq") return a.sel;
  if (q.type === "mcq") return a.sel[0] ?? "";
  return /^-?\d+$/u.test(a.num.trim()) ? Number(a.num) : Number.NaN;
};

export const isRight = (q: Gradable, a: Answer) => grade(q, toResponse(q, a));

export const show = (q: Gradable) =>
  q.type === "msq" ? q.answer.map((k) => `(${k})`).join(", ") : q.type === "mcq" ? `(${q.answer})` : String(q.answer);

/** The design system's AnswerOption state and tag for one option. */
export function optionState(q: PracticeQuestion, a: Answer, key: string) {
  const sel = a.sel.includes(key);
  if (a.checked) {
    const isAnswer = q.type === "msq" ? q.answer.includes(key) : q.answer === key;
    if (isAnswer) return sel ? { tone: "db-opt-correct", tag: "CORRECT" } : { tone: "db-opt-answer", tag: "ANSWER" };
    return sel ? { tone: "db-opt-wrong", tag: "YOUR ANSWER" } : { tone: "", tag: "" };
  }
  return sel ? { tone: "db-opt-selected", tag: "SELECTED" } : { tone: "db-opt-idle", tag: "" };
}
