import { ButtonLink } from "@/components/ui/button.tsx";
import { Icon } from "@/components/ui/icon.tsx";

import { Mockup } from "./hero-mockup.tsx";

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
          <ButtonLink variant="primary" size="lg" href="/courses">
            <Icon name="book" size={18} />
            Browse the course library
          </ButtonLink>
          <ButtonLink variant="secondary" size="lg" href="#try">
            Try a sample question
          </ButtonLink>
        </div>
        <p className="m-0 type-mono-body text-ink-subtle">
          Questions, answers &amp; explanations · no NPTEL login needed
        </p>
      </div>
      <Mockup />
    </section>
  );
}

export function Annotation({ side, children }: { side: "left" | "right"; children: string }) {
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
