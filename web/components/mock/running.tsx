import { useState } from "react";

import { Button } from "@/components/ui/button.tsx";
import { Icon } from "@/components/ui/icon.tsx";
import { Input } from "@/components/ui/input.tsx";

import type { MockQuestion, Sel } from "./mock.tsx";

/** The test in progress: one question at a time, flags, and the answer sheet. Nothing is graded here. */
export function Running({ questions, sel, onSel }: { questions: MockQuestion[]; sel: Sel; onSel: (s: Sel) => void }) {
  const [idx, setIdx] = useState(0);
  const [flags, setFlags] = useState<Record<number, boolean>>({});
  const q = questions[idx];
  if (q === undefined) return null;
  const flagged = flags[q.num] === true;
  return (
    <div className="mx-auto flex w-full max-w-[1280px] flex-wrap items-start gap-6 px-6 pt-8 pb-20">
      <main className="flex min-w-0 flex-[999_1_600px] flex-col gap-5 rounded-2xl border border-line bg-surface p-[clamp(20px,3vw,36px)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="type-mono-label text-ink-subtle">
            Question {idx + 1} of {questions.length}
          </span>
          <Button
            size="sm"
            variant={flagged ? undefined : "secondary"}
            className={flagged ? "border-accent bg-accent-soft text-accent-ink" : undefined}
            aria-pressed={flagged}
            onClick={() => {
              setFlags({ ...flags, [q.num]: !flagged });
            }}
          >
            <Icon name="flag" size={14} />
            {flagged ? "Flagged" : "Flag"}
          </Button>
        </div>
        <div key={q.num} className="swap flex flex-col gap-5">
          <div className="type-question">{q.stem}</div>
          <MockAnswer
            q={q}
            mine={sel[q.num] ?? []}
            onSet={(keys) => {
              onSel({ ...sel, [q.num]: keys });
            }}
          />
        </div>
        <div className="flex flex-wrap justify-between gap-2.5 border-t border-panel pt-2">
          <Button
            variant="secondary"
            className="min-h-control-lg px-4.5"
            disabled={idx === 0}
            onClick={() => {
              setIdx(idx - 1);
            }}
          >
            Previous
          </Button>
          <Button
            variant="primary"
            className="min-h-control-lg px-5.5"
            disabled={idx === questions.length - 1}
            onClick={() => {
              setIdx(idx + 1);
            }}
          >
            Next question
          </Button>
        </div>
      </main>
      <AnswerSheet questions={questions} sel={sel} flags={flags} idx={idx} onPick={setIdx} />
    </div>
  );
}

function MockAnswer({ q, mine, onSet }: { q: MockQuestion; mine: string[]; onSet: (keys: string[]) => void }) {
  if (q.options === null)
    return (
      <div className="db-field max-w-xs">
        <label htmlFor={`mock-${q.num}`} className="db-field-label">
          Your answer
        </label>
        <Input
          id={`mock-${q.num}`}
          className="h-control-xl font-mono text-lg"
          type="number"
          step={1}
          inputMode="numeric"
          placeholder="Enter a whole number"
          value={mine[0] ?? ""}
          onChange={(e) => {
            onSet([e.target.value]);
          }}
        />
      </div>
    );
  const multi = q.type === "msq";
  return (
    <fieldset className="m-0 flex min-w-0 flex-col gap-2.5">
      <legend className="sr-only">Answer options</legend>
      {q.options.map((o) => {
        const on = mine.includes(o.key);
        const next = multi ? (on ? mine.filter((k) => k !== o.key) : [...mine, o.key]) : [o.key];
        return (
          <button
            key={o.key}
            type="button"
            role={multi ? "checkbox" : "radio"}
            aria-checked={on}
            className={`db-opt ${multi ? "db-opt-multi" : ""} ${on ? "db-opt-selected" : "db-opt-idle"}`}
            onClick={() => {
              onSet(next.toSorted());
            }}
          >
            <span className="db-opt-key">{o.key}</span>
            <span className="min-w-0">{o.md}</span>
          </button>
        );
      })}
    </fieldset>
  );
}

function AnswerSheet(props: {
  questions: MockQuestion[];
  sel: Sel;
  flags: Record<number, boolean>;
  idx: number;
  onPick: (i: number) => void;
}) {
  const cells = props.questions.map((q, n) => {
    const answered = (props.sel[q.num] ?? []).some((k) => k !== "");
    const flagged = props.flags[q.num] === true;
    const current = n === props.idx;
    const ring = flagged
      ? "border-[2.5px] border-accent"
      : current
        ? "border-2 border-ink"
        : answered
          ? "border-[1.5px] border-ink"
          : "border-[1.5px] border-line-strong";
    const label = `Question ${n + 1}${answered ? ", answered" : ""}${flagged ? ", flagged" : ""}`;
    return { n, answered, flagged, current, ring, label };
  });
  const answered = cells.filter((c) => c.answered).length;
  return (
    <aside className="flex flex-[1_1_280px] flex-col gap-4 rounded-2xl border border-line bg-surface p-5.5">
      <h2 className="m-0 type-title-s">Answer sheet</h2>
      <div className="grid grid-cols-5 gap-2">
        {cells.map((c) => (
          <button
            key={c.n}
            type="button"
            aria-label={c.label}
            aria-current={c.current ? "step" : undefined}
            className={`aspect-square min-h-control-md rounded-full font-mono text-[13px] ${c.ring} ${c.answered ? "bg-ink text-surface" : "bg-surface text-ink-muted"}`}
            onClick={() => {
              props.onPick(c.n);
            }}
          >
            {c.n + 1}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-3.5 text-[13px] text-ink-muted">
        <span>{answered} answered</span>
        <span>{cells.filter((c) => c.flagged).length} flagged</span>
        <span>{cells.length - answered} left</span>
      </div>
    </aside>
  );
}
