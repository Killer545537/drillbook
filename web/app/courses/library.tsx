"use client";

import Link from "next/link";
import { useState } from "react";

import { Icon } from "@/components/icon.tsx";

export type LibraryCourse = { id: string; title: string; discipline: string; weeks: number; questions: number };
type Sort = "az" | "questions" | "progress";

const SORTS: [Sort, string][] = [
  ["az", "Name, A–Z"],
  ["questions", "Most questions"],
  ["progress", "My progress"],
];
const DURATIONS = [0, 4, 8, 12];
const REQUEST_URL = "https://github.com/";

export function Library({ courses }: { courses: LibraryCourse[] }) {
  const [field, setField] = useState("All");
  const [weeks, setWeeks] = useState(0);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("az");
  const [startedOnly, setStartedOnly] = useState(false);

  const q = query.trim().toLowerCase();
  // ponytail: nobody has progress until attempts are stored (build step 9), so "started" matches no course yet.
  const shown = courses
    .filter((c) => (field === "All" || c.discipline === field) && (weeks === 0 || c.weeks === weeks))
    .filter((c) => !startedOnly && (q === "" || c.title.toLowerCase().includes(q)))
    .toSorted((a, b) => (sort === "questions" ? b.questions - a.questions : a.title.localeCompare(b.title)));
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
        <input
          id="course-q"
          className="db-input pl-[42px]"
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

function FilterButton(props: { label: string; count: number; pressed: boolean; onPick: () => void }) {
  return (
    <button type="button" className="db-filter-item" aria-pressed={props.pressed} onClick={props.onPick}>
      <span>{props.label}</span>
      <span className="db-filter-count">{props.count}</span>
    </button>
  );
}

function Filters(props: {
  courses: LibraryCourse[];
  field: string;
  onField: (f: string) => void;
  weeks: number;
  onWeeks: (w: number) => void;
  startedOnly: boolean;
  onStarted: (on: boolean) => void;
}) {
  const { courses } = props;
  const fields = ["All", ...new Set(courses.map((c) => c.discipline))];
  return (
    <aside aria-label="Filters" className="flex max-w-[280px] flex-[1_1_240px] flex-col gap-7">
      <div className="db-filter">
        <div className="db-filter-heading">Field</div>
        {fields.map((f) => (
          <FilterButton
            key={f}
            label={f}
            count={f === "All" ? courses.length : courses.filter((c) => c.discipline === f).length}
            pressed={props.field === f}
            onPick={() => {
              props.onField(f);
            }}
          />
        ))}
      </div>
      <div className="db-filter">
        <div className="db-filter-heading">Duration</div>
        {DURATIONS.map((w) => (
          <FilterButton
            key={w}
            label={w === 0 ? "Any length" : `${w} weeks`}
            count={w === 0 ? courses.length : courses.filter((c) => c.weeks === w).length}
            pressed={props.weeks === w}
            onPick={() => {
              props.onWeeks(w);
            }}
          />
        ))}
      </div>
      <div>
        <div className="db-filter-heading">Progress</div>
        <button
          type="button"
          role="switch"
          aria-checked={props.startedOnly}
          className="db-switch px-3 text-[15px] font-medium"
          onClick={() => {
            props.onStarted(!props.startedOnly);
          }}
        >
          <span>Only courses I’ve started</span>
          <span className="db-switch-track" data-on={props.startedOnly} aria-hidden="true">
            <span className="db-switch-thumb" />
          </span>
        </button>
      </div>
    </aside>
  );
}

function SortMenu({ sort, onSort }: { sort: Sort; onSort: (s: Sort) => void }) {
  const label = SORTS.find(([key]) => key === sort)?.[1];
  return (
    <div className="db-dd group">
      <span id="sort-label" className="db-dd-label">
        Sort by
      </span>
      <button
        type="button"
        popoverTarget="sort-menu"
        aria-haspopup="menu"
        aria-labelledby="sort-label sort-value"
        className="db-dd-trigger [anchor-name:--sort] group-has-[:popover-open]:border-ink"
      >
        <span id="sort-value">{label}</span>
        <span className="db-dd-chev group-has-[:popover-open]:rotate-180">
          <Icon name="chevron-down" />
        </span>
      </button>
      <div
        id="sort-menu"
        popover="auto"
        role="menu"
        aria-label="Sort courses"
        className="db-dd-menu inset-auto [top:anchor(bottom)] [right:anchor(right)] m-0 mt-1.5 w-max min-w-[220px] [position-anchor:--sort] not-[:popover-open]:hidden"
      >
        <div className="db-dd-heading">Sort by</div>
        {SORTS.map(([key, text]) => (
          <button
            key={key}
            type="button"
            role="menuitemradio"
            aria-checked={sort === key}
            popoverTarget="sort-menu"
            popoverTargetAction="hide"
            className="db-dd-item"
            onClick={() => {
              onSort(key);
            }}
          >
            <span>{text}</span>
            <span className="db-dd-check flex-none">
              <Icon name="check" stroke={2.5} />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

function CourseGrid({ courses }: { courses: LibraryCourse[] }) {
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
            <div className="db-progress db-progress-success">
              <div className="db-progress-fill w-0" />
            </div>
            <span className="db-card-progress-label">Not started</span>
          </div>
        </Link>
      ))}
      <a
        href={REQUEST_URL}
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

function NoResults({ onClear }: { onClear: () => void }) {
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
        <button type="button" className="db-btn db-btn-md db-btn-primary rounded-md" onClick={onClear}>
          Clear filters
        </button>
        <a className="db-btn db-btn-md db-btn-secondary rounded-md" href={REQUEST_URL}>
          Request a course
        </a>
      </div>
    </div>
  );
}
