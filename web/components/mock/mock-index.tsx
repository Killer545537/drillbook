import { Suspense } from "react";

import { ButtonLink } from "@/components/ui/button.tsx";
import { getCourse, listCourses, mockHref } from "@/lib/queries.ts";
import { bestMocks } from "@/progress/queries.ts";

type Best = Map<string, string>;
const key = (courseId: string, week: number) => `${courseId}:${week}`;

/** Every course with questions, and its weeks that can be run as a mock. */
async function mockWeeks() {
  const courses = (await listCourses()).filter((c) => c.questions > 0);
  const details = await Promise.all(courses.map((c) => getCourse(c.id)));
  return details.flatMap((c) => (c === undefined ? [] : [{ id: c.id, title: c.title, weeks: c.weekStats }]));
}

type Course = Awaited<ReturnType<typeof mockWeeks>>[number];

function CourseMocks({ course, best }: { course: Course; best: Best }) {
  return (
    <section aria-labelledby={`m-${course.id}`} className="overflow-hidden rounded-2xl border border-line bg-surface">
      <h2 id={`m-${course.id}`} className="m-0 px-5 pt-5 pb-4 type-title-m">
        {course.title}
      </h2>
      <ul className="m-0 list-none border-t border-line-faint p-0">
        {course.weeks.map((w) => (
          <li
            key={w.week}
            className="flex flex-wrap items-center gap-4 border-b border-panel px-5 py-3.5 last:border-b-0"
          >
            <div className="min-w-0 flex-[1_1_200px]">
              <div className="font-semibold">Week {w.week}</div>
              <div className="type-caption text-ink-subtle">{w.total} questions</div>
            </div>
            <div className="w-28 flex-none text-right">
              <div className="type-mono-label text-ink-subtle">Best</div>
              <div className="font-mono">{best.get(key(course.id, w.week)) ?? "—"}</div>
            </div>
            <ButtonLink href={mockHref(course.id, w.week)} variant="secondary" size="sm" className="flex-none">
              Start mock
            </ButtonLink>
          </li>
        ))}
      </ul>
    </section>
  );
}

function MockList({ courses, best }: { courses: Course[]; best: Best }) {
  if (courses.length === 0) return <p className="m-0 text-ink-muted">No weeks have questions yet.</p>;
  return (
    <div className="flex flex-col gap-6">
      {courses.map((c) => (
        <CourseMocks key={c.id} course={c} best={best} />
      ))}
    </div>
  );
}

async function LearnerMockList({ courses }: { courses: Course[] }) {
  const best = new Map((await bestMocks())?.map((b) => [key(b.courseId, b.week), `${b.score}/${b.maxScore}`]));
  return <MockList courses={courses} best={best} />;
}

/** Every week that can be run as a mock, with the learner's best score streaming in beside each. */
export async function MockIndex() {
  const courses = await mockWeeks();
  return (
    <Suspense fallback={<MockList courses={courses} best={new Map()} />}>
      <LearnerMockList courses={courses} />
    </Suspense>
  );
}

export function MockIndexHeader() {
  return (
    <div className="mb-7">
      <div className="mb-1.5 type-mono-label text-[13px] text-ink-subtle">Timed, like the real assignment</div>
      <h1 className="m-0 type-display-m">Mock tests</h1>
    </div>
  );
}
