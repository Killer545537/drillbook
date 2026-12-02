"use client";

import { useState } from "react";

import { Icon } from "@/components/ui/icon.tsx";
import { Input } from "@/components/ui/input.tsx";

import { CourseGrid, NoResults } from "./course-grid.tsx";
import { Filters, SortMenu } from "./library-filters.tsx";

/** A course card's data; `practised` is how many of its questions the learner has answered (0 for a guest). */
export type LibraryCourse = {
  id: string;
  title: string;
  discipline: string;
  weeks: number;
  questions: number;
  practised: number;
};

/** Share of a course's questions answered, 0 to 1. */
export const share = (c: LibraryCourse) => (c.questions === 0 ? 0 : c.practised / c.questions);

const ORDER: Record<Sort, (a: LibraryCourse, b: LibraryCourse) => number> = {
  az: (a, b) => a.title.localeCompare(b.title),
  questions: (a, b) => b.questions - a.questions || a.title.localeCompare(b.title),
  progress: (a, b) => share(b) - share(a) || a.title.localeCompare(b.title),
};

export type Sort = "az" | "questions" | "progress";

export function Library({ courses }: { courses: LibraryCourse[] }) {
  const [field, setField] = useState("All");
  const [weeks, setWeeks] = useState(0);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("az");
  const [startedOnly, setStartedOnly] = useState(false);

  const q = query.trim().toLowerCase();
  const shown = courses
    .filter((c) => (field === "All" || c.discipline === field) && (weeks === 0 || c.weeks === weeks))
    .filter((c) => (!startedOnly || c.practised > 0) && (q === "" || c.title.toLowerCase().includes(q)))
    .toSorted(ORDER[sort]);
  const clear = () => {
    setField("All");
    setWeeks(0);
    setQuery("");
    setStartedOnly(false);
  };

  return (
    <>
      <LibraryHeader total={courses.length} query={query} onQuery={setQuery} />
      <div className="flex flex-wrap items-start gap-8">
        <Filters
          courses={courses}
          field={field}
          onField={setField}
          weeks={weeks}
          onWeeks={setWeeks}
          startedOnly={startedOnly}
          onStarted={setStartedOnly}
        />
        <section aria-label="Courses" className="min-w-0 flex-[999_1_560px]">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="m-0 text-[15px] text-ink-muted">
              Showing <strong className="text-ink">{shown.length}</strong> of {courses.length}
            </p>
            <SortMenu sort={sort} onSort={setSort} />
          </div>
          {shown.length > 0 ? <CourseGrid courses={shown} /> : <NoResults onClear={clear} />}
        </section>
      </div>
    </>
  );
}

function LibraryHeader({ total, query, onQuery }: { total: number; query: string; onQuery: (q: string) => void }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
      <div>
        <div className="mb-1.5 type-mono-label text-[13px] text-ink-subtle">
          Library · {total} {total === 1 ? "course" : "courses"}
        </div>
        <h1 className="m-0 type-display-m">Find your course</h1>
      </div>
      <div className="relative min-w-[260px] flex-[0_1_420px]">
        <label htmlFor="course-q" className="sr-only">
          Search courses
        </label>
        <span className="absolute top-[15px] left-3.5 text-ink-subtle">
          <Icon name="search" size={18} />
        </span>
        <Input
          id="course-q"
          className="pl-[42px]"
          type="search"
          placeholder="Search by course name"
          value={query}
          onChange={(e) => {
            onQuery(e.target.value);
          }}
        />
      </div>
    </div>
  );
}
