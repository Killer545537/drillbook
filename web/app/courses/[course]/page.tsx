import type { Route } from "next";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { AppBar } from "@/components/app-bar.tsx";
import { Icon, type IconName } from "@/components/icon.tsx";
import { openGraph } from "@/lib/og.ts";
import { getCourse, listCourses, mockHref, practiceHref } from "@/lib/queries.ts";

import { type WeekRow, Weeks } from "./weeks.tsx";

export async function generateStaticParams() {
  return (await listCourses()).map((c) => ({ course: c.id }));
}

export async function generateMetadata({ params }: PageProps<"/courses/[course]">): Promise<Metadata> {
  const course = await getCourse((await params).course);
  if (course === undefined) return { title: "Course not found" };
  const total = course.weekStats.reduce((n, w) => n + w.total, 0);
  const description = `Practise NPTEL's ${course.title} (${course.instructor}, ${course.institute}) week by week: ${total} assignment questions with answers and worked explanations.`;
  return {
    title: course.title,
    description,
    alternates: { canonical: `/courses/${course.id}` },
    openGraph: openGraph(course.title, description),
  };
}

export default async function CoursePage({ params }: PageProps<"/courses/[course]">) {
  const course = await getCourse((await params).course);
  if (course === undefined) notFound();

  const total = course.weekStats.reduce((n, w) => n + w.total, 0);
  const first = course.weekStats[0];
  const available = new Map(course.weekStats.map((w) => [w.week, w.total]));
  // Weeks 1…N from the course, plus any other week that has questions (some courses have a week 0).
  const rows: WeekRow[] = [...new Set([...Array.from({ length: course.weeks }, (_, i) => i + 1), ...available.keys()])]
    .toSorted((a, b) => a - b)
    .map((week) => ({
      week,
      total: available.get(week) ?? 0,
      href: available.has(week) ? practiceHref(course.id, week) : null,
    }));

  return (
    <>
      <AppBar current="courses" />
      <div className="mx-auto w-full max-w-[1280px] px-6 pt-7 pb-20">
        <nav aria-label="Breadcrumb" className="mb-5 text-sm text-ink-subtle">
          <Link href="/courses" className="text-ink-muted">
            Courses
          </Link>{" "}
          <span aria-hidden="true">/</span> <span className="text-ink">{course.title}</span>
        </nav>
        <div className="mb-7 flex flex-wrap items-end justify-between gap-6">
          <div className="flex max-w-[720px] flex-col gap-2.5">
            <span className="type-mono-label text-ink-subtle">
              {course.discipline} · {course.weeks} weeks · {total} questions
            </span>
            <h1 className="m-0 type-display-m">{course.title}</h1>
            <span className="type-caption text-ink-subtle">
              {course.instructor}, {course.institute} · <a href={course.nptelUrl}>NPTEL course page</a>
            </span>
          </div>
          {first !== undefined && (
            <div className="flex flex-wrap gap-2.5">
              <Link href={mockHref(course.id, first.week)} className="db-btn db-btn-secondary min-h-control-lg px-4.5">
                Mock test
              </Link>
              <Link href={practiceHref(course.id, first.week)} className="db-btn db-btn-primary min-h-control-lg px-5">
                Start week {first.week} <Icon name="arrow-right" />
              </Link>
            </div>
          )}
        </div>
        <Stats total={total} />
        <div className="flex flex-wrap items-start gap-6">
          <Weeks weeks={rows} />
          <Aside course={course} total={total} first={first?.week} />
        </div>
      </div>
    </>
  );
}

// ponytail: zeros until attempts and mock sessions are stored (build step 9).
function Stats({ total }: { total: number }) {
  return (
    <div className="mb-7 grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3">
      <div className="db-stat">
        <div className="db-stat-label">Practised</div>
        <div className="db-stat-value">
          <span className="db-stat-num">0</span>
          <span className="db-stat-unit">/ {total}</span>
        </div>
        <div className="db-progress db-progress-ink mt-3">
          <div className="db-progress-fill w-0" />
        </div>
      </div>
      <div className="db-stat">
        <div className="db-stat-label">Accuracy</div>
        <div className="db-stat-value">
          <span className="db-stat-num">—</span>
        </div>
        <div className="db-stat-foot">Answer a question to see it</div>
      </div>
      <Link href="/review" className="db-stat db-stat-accent">
        <div className="db-stat-label">Due for review</div>
        <div className="db-stat-value">
          <span className="db-stat-num">0</span>
          <span className="db-stat-unit">questions</span>
        </div>
        <div className="db-stat-foot">Open mistake ledger →</div>
      </Link>
      <div className="db-stat db-stat-dark">
        <div className="db-stat-label">Best mock score</div>
        <div className="db-stat-value">
          <span className="db-stat-num">—</span>
        </div>
        <div className="db-stat-foot">No mock tests yet</div>
      </div>
    </div>
  );
}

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

type CourseWithWeeks = NonNullable<Awaited<ReturnType<typeof getCourse>>>;

function Aside({ course, total, first }: { course: CourseWithWeeks; total: number; first: number | undefined }) {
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
              extra={<span className="font-mono text-xs text-accent-ink">0</span>}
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
              <div className="db-progress db-progress-ink mt-1.5">
                <div
                  className="db-progress-fill"
                  style={{ width: `${total === 0 ? 0 : Math.round((n / total) * 100)}%` }}
                />
              </div>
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
