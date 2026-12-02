import { buttonClass } from "@/components/ui/button.tsx";
import { MdInline } from "@/lib/markdown.tsx";

import { Annotation } from "./hero.tsx";

export function Mockup() {
  return (
    <div className="rise relative mx-auto mt-16 max-w-[1080px]">
      <Annotation side="left">Grouped by course &amp; week, in the order the assignments were released</Annotation>
      <Annotation side="right">Every question comes with its answer and a worked explanation</Annotation>
      <div aria-hidden="true" className="overflow-hidden rounded-xl border border-line-strong bg-surface shadow-hero">
        <div className="flex items-center gap-3.5 border-b border-line bg-panel px-4 py-3">
          <div className="flex gap-[7px]">
            <span className="size-[11px] rounded-full bg-line-strong" />
            <span className="size-[11px] rounded-full bg-line-strong" />
            <span className="size-[11px] rounded-full bg-line-strong" />
          </div>
          <div className="mx-auto max-w-[520px] flex-1 truncate rounded-sm border border-line bg-surface px-3 py-1.5 text-center font-mono text-xs text-ink-subtle">
            drillbook.app/courses/algorithms/week-4
          </div>
          <div className="w-[47px]" />
        </div>
        <div className="flex min-h-[460px] flex-wrap">
          <MockupSidebar />
          <MockupQuestion />
        </div>
      </div>
    </div>
  );
}

const MOCK_WEEKS = [
  { w: "W1", tone: "bg-success-tile text-success-ink" },
  { w: "W2", tone: "bg-success-tile text-success-ink" },
  { w: "W3", tone: "bg-accent-soft text-accent-ink" },
  { w: "W4", tone: "bg-ink text-surface" },
  ...["W5", "W6", "W7", "W8"].map((w) => ({ w, tone: "border border-dashed border-line-strong text-ink-subtle" })),
];

function MockupSidebar() {
  return (
    <aside className="max-w-[280px] flex-[1_1_240px] border-r border-line-faint bg-surface-sunken px-4 py-5 text-left">
      <div className="px-2 pb-2.5 type-mono-eyebrow text-ink-subtle">Courses</div>
      <div className="flex flex-col gap-0.5 text-sm">
        <div className="rounded-sm bg-ink px-2.5 py-2 font-semibold text-surface">
          Design &amp; Analysis of Algorithms
        </div>
        <div className="rounded-sm px-2.5 py-2 text-ink-muted">Introduction to Machine Learning</div>
        <div className="rounded-sm px-2.5 py-2 text-ink-muted">Database Management Systems</div>
      </div>
      <div className="px-2 pt-5.5 pb-2.5 type-mono-eyebrow text-ink-subtle">Weeks</div>
      <div className="grid grid-cols-4 gap-1.5 px-1">
        {MOCK_WEEKS.map(({ w, tone }) => (
          <span key={w} className={`flex h-[34px] items-center justify-center rounded-sm font-mono text-xs ${tone}`}>
            {w}
          </span>
        ))}
      </div>
      <div className="flex flex-wrap gap-3 px-2 pt-3.5 text-xs text-ink-subtle">
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-[2px] bg-success" />
          Mastered
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-[2px] bg-accent" />
          Needs work
        </span>
      </div>
    </aside>
  );
}

function MockupQuestion() {
  return (
    <div className="flex min-w-0 flex-[999_1_480px] flex-col gap-4.5 px-8 py-7 text-left">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="type-mono-label text-ink-subtle">Week 4 · Assignment · Q3 of 10</div>
          <div className="type-title-m">Divide and conquer</div>
        </div>
        <div className="flex gap-1.5">
          <span className="db-chip db-chip-tag">MCQ</span>
          <span className="db-chip db-chip-tag">1 mark</span>
        </div>
      </div>
      <p className="m-0 text-[17px]">
        <MdInline>{"A recurrence $T(n) = 2T(n/2) + n$ with $T(1) = 1$ solves to which of the following?"}</MdInline>
      </p>
      <div className="flex flex-col gap-2.5">
        <div className="db-opt db-opt-idle">
          <span className="db-opt-key">A</span>
          <MdInline>{String.raw`$\Theta(n)$`}</MdInline>
        </div>
        <div className="db-opt db-opt-correct">
          <span className="db-opt-key">B</span>
          <MdInline>{String.raw`$\Theta(n \log n)$`}</MdInline>
          <span className="db-opt-tag">CORRECT</span>
        </div>
        <div className="db-opt border-dashed border-accent bg-accent-wash">
          <span className="db-opt-key border-accent text-accent-ink">C</span>
          <MdInline>{String.raw`$\Theta(n^2)$`}</MdInline>
          <span className="db-opt-tag text-accent-ink">YOUR ANSWER</span>
        </div>
        <div className="db-opt db-opt-idle">
          <span className="db-opt-key">D</span>
          <MdInline>{String.raw`$\Theta(\log n)$`}</MdInline>
        </div>
      </div>
      <div className="mt-auto flex flex-wrap gap-2.5">
        <span className={buttonClass({ variant: "primary", size: "sm" })}>Next question</span>
        <span className={buttonClass({ variant: "secondary", size: "sm" })}>Add to mistake ledger</span>
      </div>
    </div>
  );
}
