"use client";

import Link from "next/link";
import { type ReactNode, useState } from "react";

import { ButtonLink } from "@/components/ui/button.tsx";

import type { LedgerItem } from "./ledger-items.tsx";

function Empty({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-line bg-surface px-6 py-14 text-center">
      <div aria-hidden="true" className="db-bubbles">
        <span className="db-bubble size-3.5" />
        <span className="db-bubble size-3.5" />
        <span className="db-bubble size-3.5" />
        <span className="db-bubble size-3.5" />
      </div>
      <h2 className="m-0 type-title-m">{title}</h2>
      <p className="m-0 max-w-[440px] text-ink-muted">{children}</p>
    </div>
  );
}

function Row({ item }: { item: LedgerItem }) {
  return (
    <li className="flex flex-wrap items-start gap-4 border-b border-panel px-5 py-4 last:border-b-0">
      <div className="flex min-w-0 flex-[1_1_360px] flex-col gap-1.5">
        <span className="type-mono-label text-ink-subtle">
          {item.course} · Week {item.week} · Q{item.num}
        </span>
        <div className="line-clamp-2 font-semibold [&_.md]:inline">{item.stem}</div>
        <div className="flex flex-wrap gap-4 text-sm">
          <span className={item.lastRight ? "text-success-ink" : "text-danger-ink"}>
            Last: {item.yours} {item.lastRight ? "(right)" : "(wrong)"}
          </span>
          <span className="text-success-ink">Answer: {item.answer}</span>
          {item.lapses > 1 && <span className="text-ink-subtle">Missed {item.lapses} times</span>}
        </div>
      </div>
      <div className="flex flex-none items-center gap-3">
        <span className={`db-chip ${item.dueToday ? "db-chip-due" : "db-chip-todo"}`}>{item.due.toUpperCase()}</span>
        <ButtonLink href={item.href} variant="secondary" size="sm">
          Practise
        </ButtonLink>
      </div>
    </li>
  );
}

/** The missed questions, soonest due first, filterable by course and to what's due today. */
export function Ledger({ items, guest }: { items: LedgerItem[]; guest: boolean }) {
  const [course, setCourse] = useState("All");
  const [dueOnly, setDueOnly] = useState(false);
  const courses = [...new Set(items.map((i) => i.course))];
  const shown = items.filter((i) => (course === "All" || i.course === course) && (!dueOnly || i.dueToday));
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
      {guest ? (
        <Empty title="Sign in to keep a ledger">
          <Link href="/sign-in">Sign in</Link> and the questions you get wrong in practice land here, then come back
          when they are due.
        </Empty>
      ) : items.length === 0 ? (
        <Empty title="Your ledger is empty">
          Questions you get wrong in practice or a mock land here, then come back when they are due.
        </Empty>
      ) : shown.length === 0 ? (
        <Empty title="Nothing due today">Every question here is scheduled for later. Come back then.</Empty>
      ) : (
        <ul className="swap m-0 list-none overflow-hidden rounded-2xl border border-line bg-surface p-0">
          {shown.map((item) => (
            <Row key={item.id} item={item} />
          ))}
        </ul>
      )}
    </section>
  );
}
