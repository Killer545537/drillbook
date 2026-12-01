import Link from "next/link";

import { ButtonLink } from "@/components/ui/button.tsx";
import { Icon } from "@/components/ui/icon.tsx";
import { type CourseDetail, courseTotal, mockHref, practiceHref } from "@/lib/queries.ts";

/** Breadcrumb, title and credit line, and the buttons into the first week. */
export function CourseHeader({ course }: { course: CourseDetail }) {
  const first = course.weekStats[0]?.week;
  return (
    <>
      {/* -mt-3: the dashboard sits closer to the app bar than other (app) pages. */}
      <nav aria-label="Breadcrumb" className="-mt-3 mb-5 text-sm text-ink-subtle">
        <Link href="/courses" className="text-ink-muted">
          Courses
        </Link>{" "}
        <span aria-hidden="true">/</span> <span className="text-ink">{course.title}</span>
      </nav>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-6">
        <div className="flex max-w-[720px] flex-col gap-2.5">
          <span className="type-mono-label text-ink-subtle">
            {course.discipline} · {course.weeks} weeks · {courseTotal(course)} questions
          </span>
          <h1 className="m-0 type-display-m">{course.title}</h1>
          <span className="type-caption text-ink-subtle">
            {course.instructor}, {course.institute} · <a href={course.nptelUrl}>NPTEL course page</a>
          </span>
        </div>
        {first !== undefined && (
          <div className="flex flex-wrap gap-2.5">
            <ButtonLink href={mockHref(course.id, first)} variant="secondary" className="min-h-control-lg px-4.5">
              Mock test
            </ButtonLink>
            <ButtonLink href={practiceHref(course.id, first)} variant="primary" className="min-h-control-lg px-5">
              Start week {first} <Icon name="arrow-right" />
            </ButtonLink>
          </div>
        )}
      </div>
    </>
  );
}
