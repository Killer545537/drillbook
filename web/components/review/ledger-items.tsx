import type { Route } from "next";
import { connection } from "next/server";
import type { ReactNode } from "react";

import { practiceHref } from "@/lib/queries.ts";
import { markdownFor } from "@/lib/week.tsx";
import { ledger } from "@/progress/queries.ts";

export type LedgerItem = {
  id: number;
  course: string;
  week: number;
  num: number;
  href: Route;
  stem: ReactNode;
  yours: string;
  lastRight: boolean;
  answer: string;
  due: string;
  dueToday: boolean;
  lapses: number;
};

/** An answer as the ledger shows it: (b), (a), (c) for MSQ, or the number. */
function shown(value: unknown) {
  if (Array.isArray(value)) return value.map((k) => `(${String(k)})`).join(", ");
  if (typeof value === "string") return `(${value})`;
  return typeof value === "number" ? String(value) : "—";
}

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
// "Today" ends at midnight in Indian time, like the profile's study days.
const dayOf = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" });
const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

/** Whether a question is due before the end of today. The ledger's "due today" and the review session both use it. */
export const isDueToday = (due: Date, now: number) => dayOf.format(due) <= dayOf.format(now);

function dueLabel(due: Date, now: number) {
  const ms = due.getTime() - now;
  if (ms <= 0) return "Due now";
  if (ms < HOUR_MS) return `Due ${relative.format(Math.ceil(ms / 60_000), "minute")}`;
  if (ms < DAY_MS) return `Due ${relative.format(Math.ceil(ms / HOUR_MS), "hour")}`;
  return `Due ${relative.format(Math.ceil(ms / DAY_MS), "day")}`;
}

/** The signed-in learner's ledger, ready to show; `guest` when nobody is signed in. Request-time: call it inside
 * Suspense. */
export async function ledgerItems() {
  const rows = await ledger();
  if (rows === null) return { guest: true, items: [] as LedgerItem[] };
  const { inline } = await markdownFor(rows.map((r) => r.stemMd));
  // Due dates are measured against the request's clock, not the prefetched App Shell's.
  await connection();
  const now = Date.now();
  const items: LedgerItem[] = rows.map((r) => ({
    id: r.questionId,
    course: r.courseTitle,
    week: r.week,
    num: r.num,
    href: practiceHref(r.courseId, r.week),
    stem: inline(r.stemMd),
    yours: shown(r.last?.answer),
    lastRight: r.last?.correct === true,
    answer: shown(r.answer),
    due: dueLabel(r.due, now),
    dueToday: isDueToday(r.due, now),
    lapses: r.lapses,
  }));
  return { guest: false, items };
}
