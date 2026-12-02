import Link from "next/link";

import { Button, ButtonLink } from "@/components/ui/button.tsx";
import { Progress } from "@/components/ui/progress.tsx";
import { NEW_ISSUE } from "@/lib/links.ts";

import { type LibraryCourse, share } from "./library.tsx";

function progressLabel(c: LibraryCourse) {
  if (c.practised === 0) return "Not started";
  if (c.practised >= c.questions) return "All practised";
  return `${c.practised} of ${c.questions} practised`;
}

export function CourseGrid({ courses }: { courses: LibraryCourse[] }) {
  return (
    <div className="swap grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-4">
      {courses.map((c) => (
        <Link key={c.id} href={`/courses/${c.id}`} className="db-card">
          <div className="db-card-top">
            <span className="db-card-field">{c.discipline}</span>
          </div>
          <h2 className="db-card-title">{c.title}</h2>
          <div className="db-card-meta">
            {c.weeks} weeks · {c.questions} {c.questions === 1 ? "question" : "questions"}
          </div>
          <div className="db-card-foot">
            <Progress value={Math.round(share(c) * 100)} tone="success" />
            <span className="db-card-progress-label">{progressLabel(c)}</span>
          </div>
        </Link>
      ))}
      <a
        href={NEW_ISSUE}
        className="db-card min-h-[200px] justify-center border-[1.5px] border-dashed border-line-strong bg-transparent"
      >
        <span className="font-display text-[19px] font-bold">Can’t find your course?</span>
        <span className="text-sm text-ink-muted">
          Raise an issue on GitHub with the course name and its NPTEL link.
        </span>
        <span className="font-mono text-xs text-accent-ink">Request a course →</span>
      </a>
    </div>
  );
}

export function NoResults({ onClear }: { onClear: () => void }) {
  return (
    <div className="swap flex flex-col items-center gap-3.5 rounded-xl border-[1.5px] border-dashed border-line-strong px-6 py-16 text-center">
      <div className="db-bubbles" aria-hidden="true">
        <span className="db-bubble size-3.5" />
        <span className="db-bubble size-3.5" />
        <span className="db-bubble size-3.5" />
        <span className="db-bubble size-3.5" />
      </div>
      <h2 className="m-0 font-display text-2xl">No courses match those filters</h2>
      <p className="m-0 max-w-[420px] text-ink-muted">
        Try a different field or duration, or request the course on GitHub.
      </p>
      <div className="flex flex-wrap justify-center gap-2.5">
        <Button variant="primary" size="md" className="rounded-md" onClick={onClear}>
          Clear filters
        </Button>
        <ButtonLink variant="secondary" size="md" className="rounded-md" href={NEW_ISSUE}>
          Request a course
        </ButtonLink>
      </div>
    </div>
  );
}
