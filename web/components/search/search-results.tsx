import Link from "next/link";
import type { KeyboardEvent, RefObject } from "react";

import { route } from "@/lib/route.ts";
import type { SearchHit } from "@/lib/search.ts";

type Run = SearchHit["snippet"][number];

/** Each run with where it starts in the snippet, which identifies it as a key. */
function withOffsets(runs: Run[]) {
  const keyed: (Run & { at: number })[] = [];
  let at = 0;
  for (const run of runs) {
    keyed.push({ ...run, at });
    at += run.text.length;
  }
  return keyed;
}

/** A stem snippet with its matches marked. Plain text only: the runs never carry HTML. */
function Snippet({ runs }: { runs: Run[] }) {
  return (
    <span className="line-clamp-2 type-body-s">
      {withOffsets(runs).map((run) =>
        run.match ? (
          <mark key={run.at} className="rounded-[3px] bg-panel px-0.5 font-semibold text-ink">
            {run.text}
          </mark>
        ) : (
          <span key={run.at}>{run.text}</span>
        ),
      )}
    </span>
  );
}

/** Arrow keys move focus through the results; up from the first goes back to the search input. */
const STEP: Partial<Record<string, number>> = { ArrowDown: 1, ArrowUp: -1 };

function moveFocus(event: KeyboardEvent<HTMLAnchorElement>, onExit: () => void) {
  const step = STEP[event.key];
  if (step === undefined) return;
  event.preventDefault();
  const links = [...(event.currentTarget.closest("ul")?.querySelectorAll("a") ?? [])];
  const next = links[links.indexOf(event.currentTarget) + step];
  if (next === undefined && step < 0) onExit();
  else next?.focus();
}

/** The matching questions, each a link to its week's practice. Enter or a click follows it and closes the dialog. */
export function SearchResults({
  listRef,
  hits,
  onExit,
  onPick,
}: {
  listRef: RefObject<HTMLUListElement | null>;
  hits: SearchHit[];
  onExit: () => void;
  onPick: () => void;
}) {
  return (
    <ul ref={listRef} aria-label="Matching questions" className="grid gap-0.5">
      {hits.map((hit) => (
        <li key={hit.id}>
          <Link
            href={route(hit.href)}
            onClick={onPick}
            onKeyDown={(event) => {
              moveFocus(event, onExit);
            }}
            className="grid gap-1 rounded-[9px] px-3 py-2.5 text-ink no-underline outline-accent hover:bg-paper hover:text-ink focus-visible:bg-paper focus-visible:outline-2"
          >
            <span className="flex min-w-0 gap-2 type-mono-label text-ink-subtle">
              <span className="flex-none">
                Week {hit.week} · Q{hit.num}
              </span>
              <span className="truncate">· {hit.courseTitle}</span>
            </span>
            <Snippet runs={hit.snippet} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
