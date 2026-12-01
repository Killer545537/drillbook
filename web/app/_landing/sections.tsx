import Link from "next/link";

import { Icon } from "@/components/icon.tsx";
import { Logo } from "@/components/logo.tsx";

const GITHUB = "https://github.com/";

export function LandingNav() {
  return (
    <header className="sticky top-0 z-20 border-b border-line-faint bg-paper">
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 py-3.5"
      >
        <Logo href="#top" size={30} />
        <div className="hidden gap-7 text-[15px] font-medium min-[960px]:flex">
          <a className="text-ink-muted no-underline hover:text-ink" href="#how">
            How it works
          </a>
          <a className="text-ink-muted no-underline hover:text-ink" href="#try">
            Try a question
          </a>
          <a className="text-ink-muted no-underline hover:text-ink" href="#features">
            Features
          </a>
          <a className="text-ink-muted no-underline hover:text-ink" href="#faq">
            FAQ
          </a>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            className="px-1.5 py-2.5 text-[15px] font-medium text-ink-muted no-underline hover:text-ink"
            href="/sign-in"
          >
            Sign in
          </Link>
          <Link className="db-btn db-btn-md db-btn-primary rounded-md" href="/courses">
            Browse courses
          </Link>
        </div>
      </nav>
    </header>
  );
}

export function Hero() {
  return (
    <section id="top" className="mx-auto max-w-[1200px] px-6 pt-22 pb-10">
      <div className="rise flex flex-col items-center gap-6 text-center">
        <div className="inline-flex items-center gap-2.5 rounded-pill border border-line bg-surface py-1.5 pr-3.5 pl-2 font-mono text-[13px] text-ink-muted">
          <span className="db-bubbles" aria-hidden="true">
            <span className="db-bubble size-2.5" />
            <span className="db-bubble db-bubble-accent size-2.5" />
            <span className="db-bubble size-2.5" />
            <span className="db-bubble size-2.5" />
          </span>
          Built for NPTEL learners · Not affiliated with NPTEL
        </div>
        <h1 className="m-0 max-w-[980px] type-display-xl">
          Every NPTEL assignment, solved and sorted into a <span className="text-accent">practice deck</span>.
        </h1>
        <p className="m-0 max-w-[640px] type-body-l text-ink-muted">
          Drillbook is a library of NPTEL courses: every weekly assignment question with its answer and a worked
          explanation, laid out by course, week and question type — so revising before the exam is drilling, not
          digging.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link className="db-btn db-btn-lg db-btn-primary" href="/courses">
            <Icon name="book" size={18} />
            Browse the course library
          </Link>
          <a className="db-btn db-btn-lg db-btn-secondary" href="#try">
            Try a sample question
          </a>
        </div>
        <p className="m-0 type-mono-body text-ink-subtle">
          Questions, answers &amp; explanations · no NPTEL login needed
        </p>
      </div>
      <Mockup />
    </section>
  );
}

function Annotation({ side, children }: { side: "left" | "right"; children: string }) {
  const left = side === "left";
  return (
    <div
      aria-hidden="true"
      className={`absolute hidden w-[150px] font-mono text-xs leading-[1.45] text-ink-muted min-[1400px]:block ${left ? "top-[150px] -left-[172px] text-right" : "top-[300px] -right-[172px]"}`}
    >
      {!left && <Arrow left={false} />}
      <span>{children}</span>
      {left && <Arrow left />}
    </div>
  );
}

function Arrow({ left }: { left: boolean }) {
  return (
    <svg width="70" height="40" viewBox="0 0 70 40" className={left ? "mt-1.5 ml-auto block" : "mb-1.5 block"}>
      <path
        d={left ? "M4 6 C 30 6, 50 14, 64 34" : "M66 34 C 40 34, 20 26, 6 6"}
        fill="none"
        stroke="var(--ink)"
        strokeWidth="1.4"
      />
      <path d={left ? "m56 32 8 3 0-8" : "m4 15 2-9 8 3"} fill="none" stroke="var(--ink)" strokeWidth="1.4" />
    </svg>
  );
}

function Mockup() {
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
      <p className="m-0 text-[17px]">A recurrence T(n) = 2T(n/2) + n with T(1) = 1 solves to which of the following?</p>
      <div className="flex flex-col gap-2.5">
        <div className="db-opt db-opt-idle">
          <span className="db-opt-key">A</span>Θ(n)
        </div>
        <div className="db-opt db-opt-correct">
          <span className="db-opt-key">B</span>Θ(n log n)<span className="db-opt-tag">CORRECT</span>
        </div>
        <div className="db-opt border-dashed border-accent bg-accent-wash">
          <span className="db-opt-key border-accent text-accent-ink">C</span>Θ(n²)
          <span className="db-opt-tag text-accent-ink">YOUR ANSWER</span>
        </div>
        <div className="db-opt db-opt-idle">
          <span className="db-opt-key">D</span>Θ(log n)
        </div>
      </div>
      <div className="mt-auto flex flex-wrap gap-2.5">
        <span className="db-btn db-btn-sm db-btn-primary">Next question</span>
        <span className="db-btn db-btn-sm db-btn-secondary">Add to mistake ledger</span>
      </div>
    </div>
  );
}

export function IncludesStrip() {
  const items = ["Single-correct MCQs", "Multi-select", "Numerical answers", "Answers with explanations"];
  return (
    <section aria-label="What each course includes" className="mt-14 border-y border-line-faint bg-surface">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-center gap-x-9 gap-y-3.5 px-6 py-5.5 font-mono text-[13px] text-ink-muted">
        <span className="font-medium text-ink">Every course includes →</span>
        {items.map((item) => (
          <span key={item} className="flex items-center gap-9">
            {item}
            <span aria-hidden="true" className="text-line-strong">
              ●
            </span>
          </span>
        ))}
        <span>Weeks 0 – 12</span>
      </div>
    </section>
  );
}

export { GITHUB };
