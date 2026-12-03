import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import { Progress } from "@/components/ui/progress.tsx";
import { Stat } from "@/components/ui/stat.tsx";
import { courseHref, listCourses } from "@/lib/queries.ts";
import { profileStats } from "@/progress/queries.ts";

type Stats = NonNullable<Awaited<ReturnType<typeof profileStats>>>;

const EMPTY: Stats = {
  practised: 0,
  answered: 0,
  correct: 0,
  courses: 0,
  mocks: 0,
  days: [],
  started: [],
  recentMocks: [],
};
const DAY_MS = 24 * 60 * 60 * 1000;
// The same calendar as the query's study days: Indian time, YYYY-MM-DD.
const dayOf = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" });
const shortDate = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });

/** The last 84 days, oldest first, as 12 columns of a week each; a filled bubble is a day with an answer. */
function StudyDays({ days, today }: { days: string[]; today: number }) {
  const studied = new Set(days);
  const cells = Array.from({ length: 84 }, (_, i) => dayOf.format(new Date(today - (83 - i) * DAY_MS)));
  const count = cells.filter((d) => studied.has(d)).length;
  return (
    <section aria-labelledby="act-h" className="rounded-2xl border border-line bg-surface p-6">
      <div className="mb-4.5 flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="act-h" className="m-0 type-title-m text-xl">
          Study days
        </h2>
        <span className="text-sm text-ink-muted">{count} of the last 84 days</span>
      </div>
      <div className="overflow-x-auto">
        <span className="sr-only">You practised on {count} of the last 84 days.</span>
        <div
          aria-hidden="true"
          className="grid grid-flow-col grid-cols-[repeat(12,22px)] grid-rows-[repeat(7,22px)] gap-1.5"
        >
          {cells.map((d) => (
            <span
              key={d}
              className={`size-[22px] rounded-full border-[1.5px] ${studied.has(d) ? "border-success bg-success" : "border-line-strong"}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function StartedCourses({ started, totals }: { started: Stats["started"]; totals: Map<string, number> }) {
  return (
    <section className="min-w-0 flex-[999_1_520px] rounded-2xl border border-line bg-surface p-6">
      <h2 className="m-0 mb-3.5 type-title-m text-xl">Courses in progress</h2>
      {started.length === 0 ? (
        <p className="m-0 text-ink-muted">
          None yet. <Link href="/courses">Pick a course</Link> and start a week.
        </p>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-4 p-0">
          {started.map((c) => {
            const total = totals.get(c.id) ?? c.practised;
            return (
              <li key={c.id}>
                <div className="flex justify-between gap-3 text-sm">
                  <Link href={courseHref(c.id)} className="font-semibold">
                    {c.title}
                  </Link>
                  <span className="font-mono text-xs text-ink-muted">
                    {c.practised}/{total}
                  </span>
                </div>
                <Progress value={total === 0 ? 0 : Math.round((c.practised / total) * 100)} className="mt-1.5" />
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function RecentMocks({ mocks, guest }: { mocks: Stats["recentMocks"]; guest: boolean }) {
  return (
    <section className="flex-[1_1_320px] rounded-2xl border border-line bg-surface p-6">
      <h2 className="m-0 mb-3.5 type-title-m text-xl">Recent mock tests</h2>
      {mocks.length === 0 ? (
        <p className="m-0 text-ink-muted">
          {guest ? "Sign in and your mock scores will be kept here." : "No mock tests yet."}
        </p>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {mocks.map((m) => (
            <li key={m.id} className="flex justify-between gap-3 text-sm">
              <span className="min-w-0">
                <span className="block truncate font-semibold">{m.courseTitle}</span>
                <span className="type-caption text-ink-subtle">
                  Week {m.week} · {shortDate.format(m.submittedAt)}
                </span>
              </span>
              <span className="flex-none font-mono">
                {m.score}/{m.maxScore}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function OverviewView({
  stats,
  guest,
  today,
  totals,
}: {
  stats: Stats;
  guest: boolean;
  today: number;
  totals: Map<string, number>;
}) {
  return (
    <div className="swap flex flex-col gap-6">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3">
        <Stat label="Questions practised" value={stats.practised} />
        <Stat
          label="Accuracy"
          value={stats.answered === 0 ? "—" : `${Math.round((stats.correct / stats.answered) * 100)}%`}
        />
        <Stat label="Courses started" value={stats.courses} />
        <Stat label="Mock tests taken" value={stats.mocks} tone="dark" />
      </div>
      <StudyDays days={stats.days} today={today} />
      <div className="flex flex-wrap items-start gap-6">
        <StartedCourses started={stats.started} totals={totals} />
        <RecentMocks mocks={stats.recentMocks} guest={guest} />
      </div>
    </div>
  );
}

async function LearnerOverview() {
  const [stats, courses] = await Promise.all([profileStats(), listCourses()]);
  const totals = new Map(courses.map((c) => [c.id, c.questions]));
  // Study days count back from the request's today.
  await connection();
  return <OverviewView stats={stats ?? EMPTY} guest={stats === null} today={Date.now()} totals={totals} />;
}

/** Totals, study days, courses in progress and recent mocks. Reads the session, so it streams in. */
export function ProfileOverview() {
  return (
    <Suspense fallback={<OverviewView stats={EMPTY} guest={false} today={0} totals={new Map()} />}>
      <LearnerOverview />
    </Suspense>
  );
}
