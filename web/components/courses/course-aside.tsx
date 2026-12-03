import type { Route } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { type ReactNode, Suspense } from "react";

import { Icon, type IconName } from "@/components/ui/icon.tsx";
import { Progress } from "@/components/ui/progress.tsx";
import { type CourseDetail, courseTotal, mockHref, practiceHref } from "@/lib/queries.ts";
import { courseProgress } from "@/progress/queries.ts";

function ModeLink(props: {
  href: Route;
  icon: IconName;
  tone: string;
  title: string;
  text: string;
  extra?: ReactNode;
}) {
  return (
    <Link href={props.href} className="db-card min-h-0 flex-row items-center gap-3.5 rounded-[14px] p-3.5">
      <span className={`flex size-9 flex-none items-center justify-center rounded-md ${props.tone}`}>
        <Icon name={props.icon} size={18} />
      </span>
      <span className="flex-1">
        <span className="block font-semibold">{props.title}</span>
        <span className="block type-caption text-ink-subtle">{props.text}</span>
      </span>
      {props.extra}
    </Link>
  );
}

function DueBadge({ due }: { due: number }) {
  return (
    <span className="font-mono text-xs text-accent-ink">
      {due}
      <span className="sr-only"> due for review</span>
    </span>
  );
}

async function LearnerDueBadge({ courseId }: { courseId: string }) {
  const progress = await courseProgress(courseId);
  // The clock is request-time: keep the due count out of the prefetched App Shell.
  await connection();
  const now = Date.now();
  return <DueBadge due={progress?.reviews.filter((r) => r.due.getTime() <= now).length ?? 0} />;
}

/** Beside the week list: study modes, the question-type breakdown and the progress legend. */
export function CourseAside({ course }: { course: CourseDetail }) {
  const total = courseTotal(course);
  const first = course.weekStats[0]?.week;
  const types = [
    ["Single-correct (MCQ)", course.weekStats.reduce((n, w) => n + w.mcq, 0)],
    ["Multi-select (MSQ)", course.weekStats.reduce((n, w) => n + w.msq, 0)],
    ["Numerical", course.weekStats.reduce((n, w) => n + w.numeric, 0)],
  ] as const;
  return (
    <aside className="flex flex-[1_1_300px] flex-col gap-4">
      {first !== undefined && (
        <div className="rounded-2xl border border-line bg-surface p-5.5">
          <h2 className="m-0 mb-3.5 type-title-s text-[19px]">Study modes</h2>
          <div className="flex flex-col gap-2">
            <ModeLink
              href={practiceHref(course.id, first)}
              icon="check"
              tone="bg-success-soft text-success-ink"
              title="Practice"
              text="Answer revealed as you go"
            />
            <ModeLink
              href="/review"
              icon="review"
              tone="bg-accent-soft text-accent-ink"
              title="Review mistakes"
              text="Only what you got wrong"
              extra={
                <Suspense fallback={<DueBadge due={0} />}>
                  <LearnerDueBadge courseId={course.id} />
                </Suspense>
              }
            />
            <ModeLink
              href={mockHref(course.id, first)}
              icon="timer"
              tone="bg-panel text-ink"
              title="Timed mock"
              text="A full week, against the clock"
            />
          </div>
        </div>
      )}
      <div className="rounded-2xl border border-line bg-surface p-5.5">
        <h2 className="m-0 mb-4 type-title-s text-[19px]">Question types</h2>
        <div className="flex flex-col gap-3.5">
          {types.map(([label, n]) => (
            <div key={label}>
              <div className="flex justify-between text-sm">
                <span>{label}</span>
                <span className="font-mono text-xs text-ink-muted">{n}</span>
              </div>
              <Progress value={total === 0 ? 0 : Math.round((n / total) * 100)} className="mt-1.5" />
            </div>
          ))}
        </div>
      </div>
      <Legend />
    </aside>
  );
}

function Legend() {
  return (
    <div className="flex flex-wrap gap-3.5 px-1 text-[13px] text-ink-muted">
      <span className="flex items-center gap-1.5">
        <span className="db-bubble db-bubble-correct size-2.5" />
        Correct
      </span>
      <span className="flex items-center gap-1.5">
        <span className="db-bubble db-bubble-wrong size-2.5" />
        Wrong
      </span>
      <span className="flex items-center gap-1.5">
        <span className="db-bubble size-2.5" />
        Not attempted
      </span>
    </div>
  );
}
