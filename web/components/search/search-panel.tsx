"use client";

import { useRouter } from "next/navigation";
import { type KeyboardEvent, type RefObject, useId, useRef, useState } from "react";

import { Icon } from "@/components/ui/icon.tsx";
import { Input } from "@/components/ui/input.tsx";
import { route } from "@/lib/route.ts";
import { MAX_QUERY, SEARCH_LIMIT, type SearchHit } from "@/lib/search.ts";

import { SearchResults } from "./search-results.tsx";
import { useSearch } from "./use-search.ts";

const HINT = "Search question text, options and explanations across every course.";

/** The line above the results once something is typed, announced to screen readers as it changes. `pending` while
 * typing hasn't settled or a request is out. */
function statusOf(q: string, hits: SearchHit[] | undefined, isError: boolean, pending: boolean) {
  if (isError) return "Search isn't working right now. Try again in a moment.";
  if (hits === undefined || (hits.length === 0 && pending)) return "Searching…";
  if (hits.length === 0) return `No questions match “${q}”.`;
  const count = `${hits.length} ${hits.length === 1 ? "question" : "questions"}`;
  return hits.length === SEARCH_LIMIT ? `Top ${count}` : count;
}

/** The search dialog's contents: the input, a status line and the matching questions. Down arrow moves into the
 * results; Enter in the input opens the best match. */
export function SearchPanel({
  inputRef,
  onClose,
}: {
  inputRef: RefObject<HTMLInputElement | null>;
  onClose: () => void;
}) {
  const router = useRouter();
  const statusId = useId();
  const list = useRef<HTMLUListElement>(null);
  const [input, setInput] = useState("");
  const { q, data, isError, isFetching } = useSearch(input);
  const typed = input.trim() !== "";
  const hits = typed ? (data ?? []) : [];

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const best = hits[0];
    if (event.key === "ArrowDown" && best !== undefined) {
      event.preventDefault();
      list.current?.querySelector("a")?.focus();
    } else if (event.key === "Enter" && best !== undefined) {
      event.preventDefault();
      router.push(route(best.href));
      onClose();
    }
  }

  return (
    <>
      <div className="flex items-center gap-2 border-b border-line-faint p-3">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-subtle">
            <Icon name="search" size={18} />
          </span>
          <Input
            ref={inputRef}
            // Not type="search": its first Escape only clears the text, and Escape should close the dialog.
            type="text"
            aria-label="Search questions"
            aria-describedby={statusId}
            placeholder="Search questions"
            maxLength={MAX_QUERY}
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="go"
            value={input}
            onChange={(event) => {
              setInput(event.target.value);
            }}
            onKeyDown={onKeyDown}
            className="pl-10"
          />
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close search"
          className="flex size-control-md flex-none items-center justify-center rounded-md text-ink-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <span className="rounded-[5px] border border-line bg-surface px-1.5 font-mono text-[11px]">ESC</span>
        </button>
      </div>
      <div className="max-h-[min(60vh,480px)] overflow-y-auto p-2" aria-busy={isFetching}>
        <output id={statusId} className="block px-3 py-2 type-caption text-ink-subtle">
          {typed ? statusOf(q, data, isError, isFetching || q !== input.trim()) : HINT}
        </output>
        <SearchResults listRef={list} hits={hits} onExit={() => inputRef.current?.focus()} onPick={onClose} />
      </div>
    </>
  );
}
