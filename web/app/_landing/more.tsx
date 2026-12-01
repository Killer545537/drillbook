import Link from "next/link";
import type { ReactNode } from "react";

import { Icon } from "@/components/icon.tsx";

import { GITHUB } from "./sections.tsx";

// Decorative grids from the design: s = mastered, a = needs work / accent, f = filled, . = empty.
const grid = (pattern: string, tones: Record<string, string>) =>
  pattern.split("").map((c, id) => ({ id, tone: tones[c] ?? "" }));
const WEEK_GRID = grid("ssas..sa....", { s: "bg-success", a: "bg-accent", ".": "bg-line" });
const CTA_BUBBLES = grid("..a.....f..f...f..", {
  a: "bg-accent",
  f: "bg-ink-line",
  ".": "border-[1.5px] border-ink-line",
});

const cardClass = "flex flex-col gap-3.5 rounded-[18px] border p-7";

export function HowItWorks() {
  return (
    <section id="how" className="mx-auto max-w-[1200px] px-6 pt-30 pb-10">
      <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
        <h2 className="m-0 max-w-[620px] type-display-l">Three clicks from course to practice.</h2>
        <p className="m-0 max-w-[380px] text-ink-muted">
          No extension, no NPTEL login. Each course is added to the library by hand, with the answer and an explanation
          for every question.
        </p>
      </div>
      <ol className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-5 p-0">
        <li className={`${cardClass} border-line bg-surface`}>
          <span className="type-mono-body text-ink-subtle">01</span>
          <h3 className="m-0 type-title-l tracking-[-0.01em]">Pick your course</h3>
          <p className="m-0 text-ink-muted">Browse the library by subject, or search for your course by name.</p>
          <div className="mt-2 flex items-center gap-2.5 rounded-lg bg-paper p-3.5 font-mono text-xs text-ink-muted">
            <Icon name="search" />
            Search “machine learning”
          </div>
        </li>
        <li className={`${cardClass} border-line bg-surface`}>
          <span className="type-mono-body text-ink-subtle">02</span>
          <h3 className="m-0 type-title-l tracking-[-0.01em]">Open a week</h3>
          <p className="m-0 text-ink-muted">
            Each week’s assignment is laid out question by question, with its options, the correct answer and a worked
            explanation.
          </p>
          <div className="mt-2 flex flex-col gap-2 rounded-lg bg-paper p-3.5">
            <div className="flex justify-between font-mono text-xs text-ink-muted">
              <span>Week 4 · Divide and conquer</span>
              <span>Q 7/10</span>
            </div>
            <div className="db-progress db-progress-accent bg-line">
              <div className="db-progress-fill w-[46%]" />
            </div>
          </div>
        </li>
        <li className={`${cardClass} border-ink bg-ink text-surface`}>
          <span className="type-mono-body text-on-ink-subtle">03</span>
          <h3 className="m-0 type-title-l tracking-[-0.01em]">Drill</h3>
          <p className="m-0 text-on-ink-muted">
            Practise by course, week or question type. Wrong answers go to your mistake ledger and come back until they
            stick.
          </p>
          <div className="mt-2 flex items-center gap-2 rounded-lg bg-ink-raised p-3.5 font-mono text-xs text-on-ink-muted">
            <span className="size-2.5 rounded-full bg-accent" />
            Questions you miss come back for review
          </div>
        </li>
      </ol>
    </section>
  );
}

export function Features() {
  return (
    <section id="features" className="mx-auto max-w-[1200px] px-6 pt-25 pb-10">
      <h2 className="m-0 mb-12 max-w-[720px] type-display-l">Structured the way exam revision actually goes.</h2>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-5">
        <SearchFeature />
        <Feature
          title="Mistake ledger"
          body="Every wrong answer is logged and spaced out for review, so the questions you keep missing come back first."
        >
          <div className="mt-auto flex h-24 items-end gap-2" aria-hidden="true">
            {[
              "h-[90%] bg-accent-soft",
              "h-[70%] bg-accent-soft",
              "h-[52%] bg-accent-soft",
              "h-[34%] bg-accent",
              "h-[18%] bg-accent",
            ].map((c) => (
              <span key={c} className={`flex-1 rounded-t-md rounded-b-[2px] ${c}`} />
            ))}
          </div>
        </Feature>
        <Feature
          title="Every question type"
          body="Single-correct, multi-select and numerical answers, checked the way the assignment checked them."
        >
          <div className="mt-auto flex flex-wrap gap-2 font-mono text-[13px]">
            {["MCQ", "MSQ", "NUMERICAL"].map((t) => (
              <span key={t} className="rounded-pill border border-line-strong px-3 py-2">
                {t}
              </span>
            ))}
          </div>
        </Feature>
        <Feature
          title="Week-by-week progress"
          body="See which weeks you’ve mastered and which need another pass before the proctored exam."
        >
          <div className="mt-auto grid grid-cols-6 gap-1.5" aria-hidden="true">
            {WEEK_GRID.map((cell) => (
              <span key={cell.id} className={`h-7 rounded-md ${cell.tone}`} />
            ))}
          </div>
        </Feature>
        <Feature
          title="Worked explanations"
          body="Not just an answer key. Each question explains why the right option is right, so you can handle a variant of it on exam day."
        >
          <div className="mt-auto flex items-center gap-3 rounded-lg bg-paper p-3.5 font-mono text-xs text-ink-muted">
            <Icon name="lightbulb" size={18} />
            Why B: sift-down work per level sums to at most 2n.
          </div>
        </Feature>
      </div>
    </section>
  );
}

function Feature({ title, body, children }: { title: string; body: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-4.5 rounded-2xl border border-line bg-surface p-7">
      <h3 className="m-0 type-title-m">{title}</h3>
      <p className="m-0 text-ink-muted">{body}</p>
      {children}
    </div>
  );
}

function SearchFeature() {
  const results = [
    ["W3·Q2", "Building a binary heap bottom-up takes…"],
    ["W3·Q7", "Which operations on a min-heap run in O(log n)?"],
    ["W5·Q1", "Dijkstra with a binary heap: total running time"],
  ];
  return (
    <div className="flex min-w-0 flex-col gap-5.5 rounded-2xl bg-ink p-8 text-surface min-[720px]:col-span-2">
      <div>
        <h3 className="m-0 mb-2 type-title-l">Find any question in a keystroke</h3>
        <p className="m-0 max-w-[520px] text-on-ink-muted">
          Search every question in the library by keyword, topic or week. Press{" "}
          <kbd className="rounded-[5px] border border-ink-line bg-ink-raised px-1.5 py-0.5 font-mono text-[13px] whitespace-nowrap">
            ⌘ K
          </kbd>{" "}
          anywhere.
        </p>
      </div>
      <div aria-hidden="true" className="overflow-hidden rounded-[14px] bg-surface text-ink shadow-pop">
        <div className="flex items-center gap-3 border-b border-line-faint px-4 py-3.5">
          <span className="text-ink-subtle">
            <Icon name="search" size={18} />
          </span>
          <span>heap</span>
          <span className="ml-auto rounded-[5px] border border-line px-1.5 py-0.5 font-mono text-[11px] text-ink-subtle">
            esc
          </span>
        </div>
        <div className="p-2">
          <div className="px-2.5 py-1.5 type-mono-eyebrow text-ink-subtle">Questions</div>
          {results.map(([ref, text], i) => (
            <div key={ref} className={`flex items-center gap-3 rounded-[9px] p-2.5 ${i === 0 ? "bg-paper" : ""}`}>
              <span className="w-12 font-mono text-[11px] text-ink-muted">{ref}</span>
              <span className="min-w-0 flex-1 truncate">{text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const FAQ = [
  [
    "Is Drillbook an official NPTEL product?",
    "No. Drillbook is an independent study site, not affiliated with or endorsed by NPTEL or the IITs.",
  ],
  [
    "Do I need an NPTEL account?",
    "No. Drillbook doesn’t connect to NPTEL at all. Open the site, pick a course and start practising.",
  ],
];

export function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-[1200px] px-6 pt-25 pb-10">
      <h2 className="m-0 mb-8 type-display-l">Questions, answered.</h2>
      <div className="flex flex-col border-t border-line">
        {FAQ.map(([q, a]) => (
          <FaqItem key={q} question={q ?? ""}>
            {a}
          </FaqItem>
        ))}
        <FaqItem question="My course isn’t listed. Can it be added?">
          Yes. <a href={GITHUB}>Raise an issue on GitHub</a> with the course name and its NPTEL course link, and it can
          be added to the library.
        </FaqItem>
      </div>
    </section>
  );
}

function FaqItem({ question, children }: { question: string; children: ReactNode }) {
  return (
    <details className="group border-b border-line">
      <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">
        {question}
        <span
          aria-hidden="true"
          className="text-2xl font-normal transition-transform duration-200 ease-out group-open:rotate-45"
        >
          +
        </span>
      </summary>
      <p className="m-0 mb-5.5 max-w-[920px] text-ink-muted">{children}</p>
    </details>
  );
}

export function FinalCta() {
  return (
    <section className="mx-auto max-w-[1200px] px-6 pt-25 pb-20">
      <div className="relative flex flex-col items-start gap-6 overflow-hidden rounded-3xl bg-ink p-[clamp(40px,6vw,80px)] text-surface">
        <div aria-hidden="true" className="absolute -top-10 -right-10 grid grid-cols-6 gap-3.5 opacity-50">
          {CTA_BUBBLES.map((cell) => (
            <span key={cell.id} className={`size-11 rounded-full ${cell.tone}`} />
          ))}
        </div>
        <h2 className="relative m-0 max-w-[720px] font-display text-[clamp(38px,5.4vw,68px)] leading-none font-extrabold tracking-[-0.035em]">
          Your exam is in the assignments. Start drilling them.
        </h2>
        <p className="relative m-0 max-w-[520px] text-lg text-on-ink-muted">
          Pick your course, open a week, start practising.
        </p>
        <div className="relative flex flex-wrap gap-3">
          <Link className="db-btn db-btn-lg db-btn-inverse" href="/courses">
            Browse courses
          </Link>
          <a className="db-btn db-btn-lg border-ink-line text-surface" href="#try">
            Try a sample question
          </a>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-line-faint">
      <div className="mx-auto flex max-w-[1200px] flex-wrap justify-between gap-5 px-6 pt-8 pb-12 text-sm text-ink-muted">
        <div className="flex max-w-[520px] flex-col gap-1.5">
          <span className="font-display text-lg font-extrabold text-ink">Drillbook</span>
          <span>
            An independent study tool. Not affiliated with, endorsed by or connected to NPTEL, IIT Madras or any IIT.
            NPTEL is a trademark of its respective owners.
          </span>
        </div>
        <div className="flex flex-wrap items-start gap-6">
          <a href={GITHUB}>GitHub</a>
        </div>
      </div>
    </footer>
  );
}
