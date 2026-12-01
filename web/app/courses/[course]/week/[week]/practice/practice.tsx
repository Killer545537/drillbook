"use client";

import { type Gradable, grade } from "@drillbook/schema/grade";
import { type ReactNode, useId, useState } from "react";

export type PracticeQuestion = Gradable & {
  num: number;
  marks: number;
  stem: ReactNode;
  options: { key: string; md: ReactNode }[] | null;
  official: ReactNode;
  generated: ReactNode;
};

// A numeric answer stays text until it is checked.
type Draft = string | string[];

const toResponse = (q: Gradable, draft: Draft) =>
  q.type === "numeric" && typeof draft === "string" && /^-?\d+$/u.test(draft.trim()) ? Number(draft) : draft;

const show = (q: Gradable) =>
  q.type === "msq" ? q.answer.map((k) => `(${k})`).join(", ") : q.type === "mcq" ? `(${q.answer})` : String(q.answer);

export function Practice({ questions }: { questions: PracticeQuestion[] }) {
  const [index, setIndex] = useState(0);
  const [drafts, setDrafts] = useState<Record<number, Draft>>({});
  const [results, setResults] = useState<Record<number, boolean>>({});
  const q = questions[index];
  if (q === undefined) return null;

  const draft = drafts[q.num] ?? (q.type === "msq" ? [] : "");
  const result = results[q.num];
  const setDraft = (next: Draft) => {
    setDrafts({ ...drafts, [q.num]: next });
  };
  const check = () => {
    setResults({ ...results, [q.num]: grade(q, toResponse(q, draft)) });
  };

  return (
    <section className="grid gap-6" aria-label={`Question ${q.num}`}>
      <Progress position={index + 1} total={questions.length} marks={q.marks} results={Object.values(results)} />
      {q.stem}
      <fieldset disabled={result !== undefined} className="grid gap-2">
        <legend className="sr-only">Your answer</legend>
        {q.options === null ? (
          <NumericAnswer value={typeof draft === "string" ? draft : ""} onChange={setDraft} />
        ) : (
          <Choices question={q} draft={draft} revealed={result !== undefined} onChange={setDraft} />
        )}
      </fieldset>
      {result === undefined ? (
        <button type="button" onClick={check} disabled={draft.length === 0} className="btn-primary justify-self-start">
          Check
        </button>
      ) : (
        <Feedback question={q} correct={result} />
      )}
      <Nav index={index} total={questions.length} onMove={setIndex} />
    </section>
  );
}

function Progress(props: { position: number; total: number; marks: number; results: boolean[] }) {
  const { position, total, marks, results } = props;
  return (
    <p className="text-sm text-zinc-500">
      Question {position} of {total} · {marks} {marks === 1 ? "mark" : "marks"} · {results.filter(Boolean).length} of{" "}
      {results.length} answered correctly
    </p>
  );
}

function Nav({ index, total, onMove }: { index: number; total: number; onMove: (to: number) => void }) {
  return (
    <nav className="flex justify-between border-t pt-4">
      <button
        type="button"
        onClick={() => {
          onMove(index - 1);
        }}
        disabled={index === 0}
        className="btn"
      >
        Previous
      </button>
      <button
        type="button"
        onClick={() => {
          onMove(index + 1);
        }}
        disabled={index === total - 1}
        className="btn"
      >
        Next
      </button>
    </nav>
  );
}

function Choices(props: { question: PracticeQuestion; draft: Draft; revealed: boolean; onChange: (d: Draft) => void }) {
  const { question: q, draft, revealed, onChange } = props;
  const id = useId();
  const multi = q.type === "msq";
  const selected = (key: string) => (multi ? draft.includes(key) : draft === key);
  const isAnswer = (key: string) => (q.type === "msq" ? q.answer.includes(key) : q.answer === key);
  const toggle = (key: string) => {
    if (!multi) onChange(key);
    else if (Array.isArray(draft)) onChange(draft.includes(key) ? draft.filter((k) => k !== key) : [...draft, key]);
  };
  const tone = (key: string) => {
    if (!revealed) return "";
    if (isAnswer(key)) return "choice-right";
    return selected(key) ? "choice-wrong" : "";
  };
  // Option text is block markdown, which a <label> can't name an input with, so name it with aria-labelledby.
  return (q.options ?? []).map((o) => (
    <label key={o.key} className={`choice ${tone(o.key)}`}>
      <input
        type={multi ? "checkbox" : "radio"}
        name="answer"
        value={o.key}
        aria-labelledby={`${id}-${o.key}`}
        checked={selected(o.key)}
        onChange={() => {
          toggle(o.key);
        }}
      />
      <div id={`${id}-${o.key}`} className="flex gap-3">
        <span className="font-medium">({o.key})</span>
        {o.md}
      </div>
    </label>
  ));
}

function NumericAnswer({ value, onChange }: { value: string; onChange: (d: Draft) => void }) {
  return (
    <label className="grid max-w-xs gap-1">
      <span className="text-sm">Your answer (an integer)</span>
      <input
        type="number"
        step={1}
        inputMode="numeric"
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
        }}
        className="input"
      />
    </label>
  );
}

function Feedback({ question: q, correct }: { question: PracticeQuestion; correct: boolean }) {
  return (
    <div className="grid gap-4">
      <output
        className={`font-semibold ${correct ? "text-green-700 dark:text-green-400" : "text-red-700 dark:text-red-400"}`}
      >
        {correct ? "Correct." : `Not quite. The answer is ${show(q)}.`}
      </output>
      {q.official !== null && (
        <section className="explanation">
          <h2 className="explanation-title">Explanation</h2>
          {q.official}
        </section>
      )}
      {q.generated !== null && (
        <section className="explanation explanation-drillbook">
          <h2 className="explanation-title">Drillbook explanation</h2>
          {q.generated}
        </section>
      )}
    </div>
  );
}
