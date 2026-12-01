"use client";

import type { Route } from "next";
import { useState } from "react";

import { ButtonLink } from "@/components/ui/button.tsx";

/** One week in the list. `results` holds the learner's latest result per question, by question number - 1:
 * true right, false wrong, undefined not answered. */
export type WeekRow = { week: number; total: number; href: Route | null; results: (boolean | undefined)[] };
type Status = "progress" | "weak" | "done" | "todo";

const FILTERS: ["all" | Status, string][] = [
  ["all", "All"],
  ["progress", "In progress"],
  ["weak", "Needs work"],
  ["done", "Mastered"],
  ["todo", "Not started"],
];

function statusOf(w: WeekRow): Status | null {
  if (w.href === null) return null;
  const answered = w.results.filter((r) => r !== undefined);
  if (answered.length === 0) return "todo";
  if (answered.includes(false)) return "weak";
  return answered.length === w.total ? "done" : "progress";
}

const CHIP: Record<Status, [string, string]> = {
  todo: ["db-chip-todo", "NOT STARTED"],
  progress: ["db-chip-progress", "IN PROGRESS"],
  weak: ["db-chip-weak", "NEEDS WORK"],
  done: ["db-chip-mastered", "MASTERED"],
};

const bubble = (r: boolean | undefined) => (r === undefined ? "" : r ? "db-bubble-correct" : "db-bubble-wrong");

export function Weeks({ weeks }: { weeks: WeekRow[] }) {
  const [filter, setFilter] = useState<"all" | Status>("all");
  const shown = filter === "all" ? weeks : weeks.filter((w) => statusOf(w) === filter);
  return (
    <section
      aria-labelledby="weeks-h"
      className="min-w-0 flex-[999_1_640px] overflow-hidden rounded-2xl border border-line bg-surface"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5 pb-4">
        <h2 id="weeks-h" className="m-0 type-title-m">
          Weeks
        </h2>
        <fieldset className="db-seg m-0">
          <legend className="sr-only">Filter weeks</legend>
          {FILTERS.map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              className="db-seg-item px-3 text-[13px]"
              onClick={() => {
                setFilter(key);
              }}
            >
              {label}
              <span className="db-seg-count">
                {key === "all" ? weeks.length : weeks.filter((w) => statusOf(w) === key).length}
              </span>
            </button>
          ))}
        </fieldset>
      </div>
      <ul className="swap m-0 list-none border-t border-line-faint p-0">
        {shown.map((w) => (
          <WeekItem key={w.week} week={w} />
        ))}
        {shown.length === 0 && <li className="px-6 py-12 text-center text-ink-muted">No weeks here yet.</li>}
      </ul>
    </section>
  );
}

function WeekItem({ week: w }: { week: WeekRow }) {
  const code = `W${String(w.week).padStart(2, "0")}`;
  if (w.href === null)
    return (
      <li className="flex items-center gap-4 border-b border-panel px-5 py-3.5 text-ink-subtle">
        <span className="flex size-11 flex-none items-center justify-center rounded-lg border border-dashed border-line-strong font-mono text-[13px]">
          {code}
        </span>
        <div className="min-w-0 flex-[1_1_200px]">
          <div className="font-semibold">Week {w.week}</div>
          <div className="type-caption">Questions not added yet</div>
        </div>
      </li>
    );
  const status = statusOf(w) ?? "todo";
  const [chip, label] = CHIP[status];
  const right = w.results.filter((r) => r === true).length;
  const wrong = w.results.filter((r) => r === false).length;
  return (
    <li className="flex flex-wrap items-center gap-4 border-b border-panel px-5 py-3.5 transition-colors hover:bg-surface-sunken">
      <span className="flex size-11 flex-none items-center justify-center rounded-lg bg-paper font-mono text-[13px] text-ink-muted">
        {code}
      </span>
      <div className="min-w-0 flex-[1_1_200px]">
        <div className="font-semibold">Week {w.week}</div>
        <div className="type-caption text-ink-subtle">{w.total} questions</div>
      </div>
      <span className="sr-only">
        {right} right, {wrong} wrong, {w.total - right - wrong} not attempted
      </span>
      <div aria-hidden="true" className="db-bubbles">
        {Array.from({ length: w.total }, (_, i) => i).map((i) => (
          <span key={`${w.week}-${i}`} className={`db-bubble ${bubble(w.results[i])}`} />
        ))}
      </div>
      <span className={`db-chip ${chip} w-26 flex-none`}>{label}</span>
      <ButtonLink href={w.href} variant="secondary" size="sm" className="flex-none">
        {status === "todo" ? "Start" : status === "done" ? "Review" : "Continue"}
      </ButtonLink>
    </li>
  );
}
