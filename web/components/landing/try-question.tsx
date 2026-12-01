"use client";

import { useState } from "react";

import { Button, buttonClass } from "@/components/ui/button.tsx";

const TABS = ["Practice", "Review", "Timed"] as const;
const OPTIONS = [
  ["A", "O(n log n)"],
  ["B", "O(n)"],
  ["C", "O(log n)"],
  ["D", "O(n²)"],
] as const;
const CORRECT = "B";

export function TryQuestion() {
  const [tab, setTab] = useState(0);
  return (
    <section id="try" className="mx-auto max-w-[1200px] px-6 pt-25 pb-10">
      <div className="flex flex-wrap items-start gap-12">
        <div className="flex max-w-[420px] flex-[1_1_320px] flex-col gap-4.5 pt-3">
          <span className="type-mono-label text-accent-ink">Interactive</span>
          <h2 className="m-0 type-display-l">One deck, three ways to study.</h2>
          <p className="m-0 text-ink-muted">
            Practice mode reveals the answer as you go. Review mode works through only what you got wrong. Timed mode
            runs a full week as a mock test.
          </p>
          <p className="m-0 type-mono-body text-ink-subtle">Pick an option on the right to try it.</p>
        </div>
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
          {tab === 0 && <PracticeDemo />}
          {tab === 1 && <ReviewDemo />}
          {tab === 2 && <TimedDemo />}
        </div>
      </div>
    </section>
  );
}

function PracticeDemo() {
  const [picked, setPicked] = useState<string>();
  const tone = (key: string) => {
    if (picked === undefined) return "db-opt-idle";
    if (key === CORRECT) return picked === key ? "db-opt-correct" : "db-opt-answer";
    return picked === key ? "db-opt-wrong" : "db-opt-idle";
  };
  const tag = (key: string) => {
    if (picked === undefined) return "";
    if (key === CORRECT) return picked === key ? "CORRECT" : "ANSWER";
    return picked === key ? "YOUR ANSWER" : "";
  };
  return (
    <div className="swap flex flex-col gap-4">
      <div className="type-mono-label text-ink-subtle">Sample · Algorithms · Week 3 · MCQ</div>
      <p className="m-0 text-lg font-medium">
        Building a binary heap from an unsorted array of n elements with bottom-up heapify takes, in the worst case:
      </p>
      <div role="radiogroup" aria-label="Answer options" className="flex flex-col gap-2.5">
        {OPTIONS.map(([key, text]) => (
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
            <span>{text}</span>
            <span className="db-opt-tag">{tag(key)}</span>
          </button>
        ))}
      </div>
      {picked !== undefined && (
        <div className="swap flex flex-col gap-1.5 rounded-lg bg-paper px-4.5 py-4">
          <strong className="type-title-s">
            {picked === CORRECT ? "Correct — it’s linear." : "Not quite — it’s O(n)."}
          </strong>
          <span className="text-[15px] text-ink-muted">
            Most nodes sit near the leaves and sift down only a few levels. Summing the work level by level gives a
            series bounded by 2n, so the build is linear — even though one sift-down can cost O(log n).
          </span>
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
