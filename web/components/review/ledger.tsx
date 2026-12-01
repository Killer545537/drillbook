"use client";

import { useState } from "react";

// ponytail: the ledger is empty until attempts and FSRS review state are stored (build step 9). The filters work
// now; the expandable question rows from the design are built with that data.
export function Ledger({ courses }: { courses: string[] }) {
  const [course, setCourse] = useState("All");
  const [dueOnly, setDueOnly] = useState(false);
  return (
    <section aria-label="Ledger" className="min-w-0 flex-[999_1_640px]">
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
        <fieldset className="m-0 flex flex-wrap gap-1.5">
          <legend className="sr-only">Course</legend>
          {["All", ...courses].map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={course === c}
              className="min-h-control-sm rounded-pill border border-line-strong bg-surface px-3.5 text-sm font-medium text-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-surface"
              onClick={() => {
                setCourse(c);
              }}
            >
              {c}
            </button>
          ))}
        </fieldset>
        <label className="flex min-h-control-md cursor-pointer items-center gap-2.5 text-sm">
          <input
            type="checkbox"
            checked={dueOnly}
            onChange={(e) => {
              setDueOnly(e.target.checked);
            }}
            className="m-0 size-[18px] accent-ink"
          />
          Due today only
        </label>
      </div>
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-line bg-surface px-6 py-14 text-center">
        <div aria-hidden="true" className="db-bubbles">
          <span className="db-bubble size-3.5" />
          <span className="db-bubble size-3.5" />
          <span className="db-bubble size-3.5" />
          <span className="db-bubble size-3.5" />
        </div>
        <h2 className="m-0 type-title-m">Your ledger is empty</h2>
        <p className="m-0 max-w-[440px] text-ink-muted">
          Questions you get wrong in practice will land here once sign-in arrives, then come back when they are due.
        </p>
      </div>
    </section>
  );
}
