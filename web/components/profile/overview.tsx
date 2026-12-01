import Link from "next/link";

import { Stat } from "@/components/ui/stat.tsx";

const DAYS = Array.from({ length: 84 }, (_, id) => id);

// ponytail: a guest has no history yet; every figure here comes from attempts and mock sessions (build step 9).
export function Overview() {
  return (
    <div className="swap flex flex-col gap-6">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3">
        <Stat label="Questions practised" value={0} />
        <Stat label="Accuracy" value="—" />
        <Stat label="Courses started" value={0} />
        <Stat label="Mock tests taken" value={0} tone="dark" />
      </div>
      <section aria-labelledby="act-h" className="rounded-2xl border border-line bg-surface p-6">
        <div className="mb-4.5 flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="act-h" className="m-0 type-title-m text-xl">
            Study days
          </h2>
          <span className="text-sm text-ink-muted">0 of the last 84 days</span>
        </div>
        <div className="overflow-x-auto">
          <span className="sr-only">No practice in the last 84 days.</span>
          <div
            aria-hidden="true"
            className="grid grid-flow-col grid-cols-[repeat(12,22px)] grid-rows-[repeat(7,22px)] gap-1.5"
          >
            {DAYS.map((d) => (
              <span key={d} className="size-[22px] rounded-full border-[1.5px] border-line-strong" />
            ))}
          </div>
        </div>
      </section>
      <div className="flex flex-wrap items-start gap-6">
        <section className="min-w-0 flex-[999_1_520px] rounded-2xl border border-line bg-surface p-6">
          <h2 className="m-0 mb-3.5 type-title-m text-xl">Courses in progress</h2>
          <p className="m-0 text-ink-muted">
            None yet. <Link href="/courses">Pick a course</Link> and start a week.
          </p>
        </section>
        <section className="flex-[1_1_320px] rounded-2xl border border-line bg-surface p-6">
          <h2 className="m-0 mb-3.5 type-title-m text-xl">Recent mock tests</h2>
          <p className="m-0 text-ink-muted">Your scores will be kept here once sign-in arrives.</p>
        </section>
      </div>
    </div>
  );
}
