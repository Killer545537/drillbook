import { Icon } from "@/components/ui/icon.tsx";

import { type LibraryCourse, type Sort } from "./library.tsx";

const SORTS: [Sort, string][] = [
  ["az", "Name, A–Z"],
  ["questions", "Most questions"],
  ["progress", "My progress"],
];

const DURATIONS = [0, 4, 8, 12];

function FilterButton(props: { label: string; count: number; pressed: boolean; onPick: () => void }) {
  return (
    <button type="button" className="db-filter-item" aria-pressed={props.pressed} onClick={props.onPick}>
      <span>{props.label}</span>
      <span className="db-filter-count">{props.count}</span>
    </button>
  );
}

export function Filters(props: {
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

export function SortMenu({ sort, onSort }: { sort: Sort; onSort: (s: Sort) => void }) {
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
