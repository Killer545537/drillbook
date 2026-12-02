"use client";

import { type ReactNode, useState } from "react";

import { Button, buttonClass } from "@/components/ui/button.tsx";

const TABS = ["Practice", "Review", "Timed"] as const;

/** The practice tab's sample question, its markdown already rendered on the server (KaTeX never reaches the browser). */
export type Sample = {
  stem: ReactNode;
  options: readonly { key: string; md: ReactNode }[];
  correct: string;
  /** The feedback title after a wrong pick. */
  wrong: ReactNode;
  explanation: ReactNode;
};

export function StudyModes({ sample }: { sample: Sample }) {
  const [tab, setTab] = useState(0);
  return (
    <div className="min-w-0 flex-[999_1_560px] rounded-2xl border border-line bg-surface p-6 shadow-pop max-sm:p-4">
      <div
        role="tablist"
        aria-label="Study mode"
        className="db-seg relative mb-6 flex-nowrap [--tab-w:116px] max-sm:[--tab-w:88px]"
      >
        <span
          aria-hidden="true"
          className="slide absolute top-1 left-1 h-9 w-(--tab-w) rounded-[9px] bg-surface shadow-raised"
          style={{ transform: `translateX(calc(${tab} * (var(--tab-w) + 4px)))` }}
        />
        {TABS.map((label, i) => (
          <button
            key={label}
            type="button"
            role="tab"
            aria-selected={tab === i}
            onClick={() => {
              setTab(i);
            }}
            className="db-seg-item relative w-(--tab-w) bg-transparent! shadow-none! aria-selected:text-ink"
          >
            {label}
          </button>
        ))}
      </div>
      {tab === 0 && <PracticeDemo sample={sample} />}
      {tab === 1 && <ReviewDemo />}
      {tab === 2 && <TimedDemo />}
    </div>
  );
}

function PracticeDemo({ sample }: { sample: Sample }) {
  const [picked, setPicked] = useState<string>();
  const { correct } = sample;
  const tone = (key: string) => {
    if (picked === undefined) return "db-opt-idle";
    if (key === correct) return picked === key ? "db-opt-correct" : "db-opt-answer";
    return picked === key ? "db-opt-wrong" : "db-opt-idle";
  };
  const tag = (key: string) => {
    if (picked === undefined) return "";
    if (key === correct) return picked === key ? "CORRECT" : "ANSWER";
    return picked === key ? "YOUR ANSWER" : "";
  };
  return (
    <div className="swap flex flex-col gap-4">
      <div className="type-mono-label text-ink-subtle">Sample · Algorithms · Week 3 · MCQ</div>
      <p className="m-0 text-lg font-medium">{sample.stem}</p>
      <div role="radiogroup" aria-label="Answer options" className="flex flex-col gap-2.5">
        {sample.options.map(({ key, md }) => (
          <button
            key={key}
            type="button"
            // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- AnswerOption: picking reveals the answer, and native radios pick on arrow keys
            role="radio"
            aria-checked={picked === key}
            onClick={() => {
              setPicked((p) => p ?? key);
            }}
            className={`db-opt ${tone(key)}`}
          >
            <span className="db-opt-key">{key}</span>
            <span className="min-w-0">{md}</span>
            <span className="db-opt-tag">{tag(key)}</span>
          </button>
        ))}
      </div>
      {picked !== undefined && (
        <div className="swap flex flex-col gap-1.5 rounded-lg bg-paper px-4.5 py-4">
          <strong className="type-title-s">{picked === correct ? "Correct — it’s linear." : sample.wrong}</strong>
          <span className="text-[15px] text-ink-muted">{sample.explanation}</span>
        </div>
      )}
      <div>
        <Button
          variant="secondary"
          size="md"
          className="rounded-md"
          onClick={() => {
            setPicked(undefined);
          }}
        >
          Try again
        </Button>
      </div>
    </div>
  );
}

const LEDGER = [
  ["W2", "Stability of merge sort vs quicksort", "Missed twice · last seen 3 days ago", "MSQ"],
  ["W3", "Heap build complexity", "Missed once · last seen yesterday", "MCQ"],
  ["W4", "Master theorem, case 2", "Missed once · last seen today", "NUM"],
] as const;

function ReviewDemo() {
  return (
    <div className="swap flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="type-mono-label text-ink-subtle">Mistake ledger · Algorithms</div>
        <div className="type-mono-label text-accent-ink">3 due today</div>
      </div>
      {LEDGER.map(([week, title, meta, type]) => (
        <div key={week} className="flex items-center gap-3.5 rounded-lg border border-line p-4">
          <span className="flex size-9 flex-none items-center justify-center rounded-md bg-accent-soft font-mono text-xs text-accent-ink">
            {week}
          </span>
          <div className="min-w-0 flex-1">
            <div className="font-semibold">{title}</div>
            <div className="type-caption text-ink-subtle">{meta}</div>
          </div>
          <span className="font-mono text-xs text-ink-muted">{type}</span>
        </div>
      ))}
      <div>
        <span className={buttonClass({ variant: "primary", size: "md" }, "rounded-md")}>Review 3 questions</span>
      </div>
    </div>
  );
}

function TimedDemo() {
  const tiles = [
    ["10", "questions"],
    ["15:00", "minutes"],
    ["1", "mark each"],
  ];
  return (
    <div className="swap flex flex-col gap-4.5">
      <div className="type-mono-label text-ink-subtle">Mock test · Algorithms · Week 4</div>
      <div className="grid grid-cols-3 gap-3 max-sm:gap-2">
        {tiles.map(([value, label]) => (
          <div key={label} className="rounded-lg bg-paper p-4.5">
            <div className="type-stat text-[34px] max-sm:text-2xl">{value}</div>
            <div className="mt-1.5 type-caption text-ink-subtle">{label}</div>
          </div>
        ))}
      </div>
      <p className="m-0 text-[15px] text-ink-muted">
        Answers are hidden until you submit. See your score at the end, with the explanation for every question.
      </p>
      <div>
        <span className={buttonClass({ variant: "accent", size: "md" }, "rounded-md")}>Start mock test</span>
      </div>
    </div>
  );
}
