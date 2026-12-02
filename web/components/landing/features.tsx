import type { ReactNode } from "react";

import { Icon } from "@/components/ui/icon.tsx";
import { MdInline } from "@/lib/markdown.tsx";

import { grid } from "./grid.ts";

const WEEK_GRID = grid("ssas..sa....", { s: "bg-success", a: "bg-accent", ".": "bg-line" });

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
            <MdInline>{"Why B: sift-down work per level sums to at most $2n$."}</MdInline>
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
