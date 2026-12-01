import { Icon } from "@/components/ui/icon.tsx";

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
