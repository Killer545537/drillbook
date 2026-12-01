"use client";

import { type ReactNode, useState } from "react";

import { SettingsTab } from "./settings.tsx";

const TABS = ["Overview", "Settings"] as const;

/** Overview and Settings tabs. The overview is a server component (it reads progress), so the page passes it in. */
export function ProfileTabs({ overview }: { overview: ReactNode }) {
  const [tab, setTab] = useState(0);
  // pb-10: room below the last setting for the sticky save bar.
  return (
    <div className="pb-10">
      <div className="mb-8 flex justify-center">
        <div role="tablist" aria-label="Profile sections" className="db-seg relative flex-nowrap bg-line-faint">
          <span
            aria-hidden="true"
            className="slide absolute top-1 left-1 h-9 w-32 rounded-[9px] bg-surface shadow-raised"
            style={{ transform: `translateX(${tab * 132}px)` }}
          />
          {TABS.map((label, i) => (
            <button
              key={label}
              type="button"
              role="tab"
              aria-selected={tab === i}
              className="db-seg-item relative w-32 bg-transparent! shadow-none! aria-selected:text-ink"
              onClick={() => {
                setTab(i);
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      {tab === 0 ? overview : <SettingsTab />}
    </div>
  );
}
