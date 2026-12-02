"use client";

import { useEffect, useRef } from "react";

import { Icon } from "@/components/ui/icon.tsx";

import { SearchPanel } from "./search-panel.tsx";

/** The app bar's search trigger and the dialog it opens. ⌘K or Ctrl+K toggles it from anywhere under the app bar;
 * Escape or a click outside closes it, and focus returns to wherever it was. Icon-only below md. */
export function SearchButton() {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);

  function open() {
    dialog.current?.showModal();
    input.current?.focus();
    input.current?.select();
  }
  function close() {
    dialog.current?.close();
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k" || event.repeat) return;
      event.preventDefault();
      if (dialog.current?.open === true) close();
      else open();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
    };
  });

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-label="Search questions"
        aria-haspopup="dialog"
        aria-keyshortcuts="Meta+K Control+K"
        className="ml-auto flex h-control-sm flex-[0_1_340px] items-center gap-2.5 rounded-md border border-line bg-surface-sunken px-3 text-sm text-ink-subtle hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent max-md:size-control-md max-md:flex-none max-md:justify-center max-md:px-0"
      >
        <Icon name="search" />
        <span className="max-md:hidden">Search questions</span>
        <span className="ml-auto rounded-[5px] border border-line bg-surface px-1.5 font-mono text-[11px] max-md:hidden">
          ⌘K
        </span>
      </button>
      <dialog
        ref={dialog}
        closedby="any"
        aria-label="Search questions"
        className="mx-auto mt-[12vh] w-[min(640px,calc(100%-32px))] max-w-none overflow-hidden rounded-2xl border border-line bg-surface p-0 text-ink shadow-pop backdrop:bg-ink/40"
      >
        <SearchPanel inputRef={input} onClose={close} />
      </dialog>
    </>
  );
}
