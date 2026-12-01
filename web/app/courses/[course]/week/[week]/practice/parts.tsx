import type { Route } from "next";
import Link from "next/link";

import { type Answer, isRight, optionState, type PracticeQuestion, type Put, show } from "./model.ts";

export function QuestionHeader({ q, position, total }: { q: PracticeQuestion; position: number; total: number }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <span className="type-mono-label text-ink-subtle">
        Question {position} of {total}
      </span>
      <div className="flex gap-1.5">
        <span className="db-chip db-chip-tag">{q.typeLabel.toUpperCase()}</span>
        <span className="db-chip db-chip-tag">
          {q.marks} {q.marks === 1 ? "mark" : "marks"}
        </span>
      </div>
    </div>
  );
}

export function Options({ q, a, put }: { q: PracticeQuestion; a: Answer; put: Put }) {
  const multi = q.type === "msq";
  const pick = (key: string) => {
    if (a.checked) return;
    if (multi) put({ sel: a.sel.includes(key) ? a.sel.filter((k) => k !== key) : [...a.sel, key] });
    else put({ sel: [key], checked: true });
  };
  // Buttons, as in the design system's AnswerOption: an MCQ is checked the moment it is picked, and native radios
  // would pick (and so reveal the answer) on every arrow key.
  return (
    <fieldset className="m-0 flex min-w-0 flex-col gap-2.5">
      <legend className="sr-only">Answer options</legend>
      {(q.options ?? []).map((o) => {
        const { tone, tag } = optionState(q, a, o.key);
        return (
          <button
            key={o.key}
            type="button"
            role={multi ? "checkbox" : "radio"}
            aria-checked={a.sel.includes(o.key)}
            aria-disabled={a.checked}
            className={`db-opt ${multi ? "db-opt-multi" : ""} ${tone}`}
            onClick={() => {
              pick(o.key);
            }}
          >
            <span className="db-opt-key">{o.key}</span>
            <span className="min-w-0">{o.md}</span>
            <span className="db-opt-tag">{tag}</span>
          </button>
        );
      })}
    </fieldset>
  );
}

export function NumericAnswer({ q, a, put }: { q: PracticeQuestion; a: Answer; put: Put }) {
  const state = a.checked ? (isRight(q, a) ? "border-success bg-success-soft" : "border-danger bg-danger-soft") : "";
  return (
    <div className="db-field max-w-xs">
      <label htmlFor={`num-${q.num}`} className="db-field-label">
        Your answer
      </label>
      <input
        id={`num-${q.num}`}
        className={`db-input h-control-xl border-[1.5px] font-mono text-lg ${state}`}
        type="number"
        step={1}
        inputMode="numeric"
        placeholder="Enter a whole number"
        value={a.num}
        disabled={a.checked}
        onChange={(e) => {
          put({ num: e.target.value });
        }}
      />
    </div>
  );
}

export function Verdict({ q, right }: { q: PracticeQuestion; right: boolean }) {
  return (
    <div className="swap flex flex-col gap-4">
      <output className={`flex flex-col gap-2 rounded-[14px] px-5 py-4.5 ${right ? "bg-success-soft" : "bg-paper"}`}>
        <strong className={`type-title-s ${right ? "text-success-ink" : "text-danger-ink"}`}>
          {right ? "Correct" : `Not quite. The answer is ${show(q)}.`}
        </strong>
      </output>
      {q.official !== null && (
        <section className="explanation">
          <h2 className="explanation-title m-0">Explanation</h2>
          {q.official}
        </section>
      )}
      {q.generated !== null && (
        <section className="explanation explanation-drillbook">
          <h2 className="explanation-title m-0">Drillbook explanation</h2>
          {q.generated}
        </section>
      )}
    </div>
  );
}

export function Footer(props: {
  q: PracticeQuestion;
  a: Answer;
  put: Put;
  idx: number;
  total: number;
  onMove: (i: number) => void;
  backHref: Route;
}) {
  const { q, a, idx, total, onMove } = props;
  const canCheck = q.type === "numeric" ? a.num.trim() !== "" : a.sel.length > 0;
  const primary = "db-btn db-btn-primary min-h-control-lg px-5.5";
  return (
    <div className="flex flex-wrap justify-between gap-2.5 border-t border-panel pt-2">
      <button
        type="button"
        className="db-btn db-btn-secondary min-h-control-lg px-4.5"
        disabled={idx === 0}
        onClick={() => {
          onMove(idx - 1);
        }}
      >
        Previous
      </button>
      <div className="flex flex-wrap gap-2.5">
        {!a.checked && q.type !== "mcq" && (
          <button
            type="button"
            className={primary}
            disabled={!canCheck}
            onClick={() => {
              props.put({ checked: true });
            }}
          >
            Check answer
          </button>
        )}
        {idx < total - 1 ? (
          <button
            type="button"
            className={primary}
            onClick={() => {
              onMove(idx + 1);
            }}
          >
            Next question
          </button>
        ) : (
          <Link href={props.backHref} className={primary}>
            Back to course
          </Link>
        )}
      </div>
    </div>
  );
}
