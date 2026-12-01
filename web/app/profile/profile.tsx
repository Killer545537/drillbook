"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";

import { noSubscribe, parseSettings, type Settings, storedSettings, writeSettings } from "@/lib/settings.ts";

const TABS = ["Overview", "Settings"] as const;
const DAYS = Array.from({ length: 84 }, (_, id) => id);
const PACES: [number, string][] = [
  [60, "1:00"],
  [90, "1:30"],
  [120, "2:00"],
];

export function Profile() {
  const [tab, setTab] = useState(0);
  return (
    <>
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
      {tab === 0 ? <Overview /> : <SettingsTab />}
    </>
  );
}

// ponytail: a guest has no history yet; every figure here comes from attempts and mock sessions (build step 9).
function Overview() {
  return (
    <div className="swap flex flex-col gap-6">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3">
        {["Questions practised", "Accuracy", "Courses started"].map((label) => (
          <div key={label} className="db-stat">
            <div className="db-stat-label">{label}</div>
            <div className="db-stat-num mt-1">{label === "Accuracy" ? "—" : 0}</div>
          </div>
        ))}
        <div className="db-stat db-stat-dark">
          <div className="db-stat-label">Mock tests taken</div>
          <div className="db-stat-num mt-1">0</div>
        </div>
      </div>
      <section aria-labelledby="act-h" className="rounded-2xl border border-line bg-surface p-6">
        <div className="mb-4.5 flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="act-h" className="m-0 type-title-m text-xl">
            Study days
          </h2>
          <span className="text-sm text-ink-muted">0 of the last 84 days</span>
        </div>
        <div className="overflow-x-auto">
          <span className="sr-only">No practice in the last 84 days.</span>
          <div
            aria-hidden="true"
            className="grid grid-flow-col grid-cols-[repeat(12,22px)] grid-rows-[repeat(7,22px)] gap-1.5"
          >
            {DAYS.map((d) => (
              <span key={d} className="size-[22px] rounded-full border-[1.5px] border-line-strong" />
            ))}
          </div>
        </div>
      </section>
      <div className="flex flex-wrap items-start gap-6">
        <section className="min-w-0 flex-[999_1_520px] rounded-2xl border border-line bg-surface p-6">
          <h2 className="m-0 mb-3.5 type-title-m text-xl">Courses in progress</h2>
          <p className="m-0 text-ink-muted">
            None yet. <Link href="/courses">Pick a course</Link> and start a week.
          </p>
        </section>
        <section className="flex-[1_1_320px] rounded-2xl border border-line bg-surface p-6">
          <h2 className="m-0 mb-3.5 type-title-m text-xl">Recent mock tests</h2>
          <p className="m-0 text-ink-muted">Your scores will be kept here once sign-in arrives.</p>
        </section>
      </div>
    </div>
  );
}

function SettingsTab() {
  const saved = parseSettings(useSyncExternalStore(noSubscribe, storedSettings, () => null));
  const [draft, setDraft] = useState<Settings | undefined>();
  const [justSaved, setJustSaved] = useState(false);
  const current = draft ?? saved;
  const set = (patch: Partial<Settings>) => {
    setDraft({ ...current, ...patch });
    setJustSaved(false);
  };
  const save = () => {
    writeSettings(current);
    setDraft(undefined);
    setJustSaved(true);
  };
  return (
    <div className="swap mx-auto flex max-w-[880px] flex-col gap-5">
      <GuestAccount />
      <StudyPreferences current={current} set={set} />
      <SaveBar
        dirty={draft !== undefined}
        justSaved={justSaved}
        onDiscard={() => {
          setDraft(undefined);
        }}
        onSave={save}
      />
    </div>
  );
}

function GuestAccount() {
  return (
    <section
      aria-labelledby="s-acc"
      className="flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-line bg-surface p-6"
    >
      <div>
        <h2 id="s-acc" className="m-0 type-title-m text-xl">
          Account
        </h2>
        <div className="type-body-s text-ink-muted">
          You’re browsing as a guest. Preferences are saved in this browser only.
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Link href="/sign-in" className="db-btn db-btn-sm db-btn-secondary">
          Sign in
        </Link>
        <Link href="/sign-up" className="db-btn db-btn-sm db-btn-primary">
          Create account
        </Link>
      </div>
    </section>
  );
}

function SwitchRow(props: { id: string; label: string; help: string; on: boolean; onToggle: () => void }) {
  return (
    <div className="flex items-center justify-between gap-5 border-b border-panel py-4">
      <div id={props.id} className="flex-1">
        <div className="font-semibold">{props.label}</div>
        <div className="type-body-s text-ink-muted">{props.help}</div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={props.on}
        aria-labelledby={props.id}
        className="db-switch w-auto flex-none p-0"
        onClick={props.onToggle}
      >
        <span className="db-switch-track" data-on={props.on} aria-hidden="true">
          <span className="db-switch-thumb" />
        </span>
      </button>
    </div>
  );
}

function StudyPreferences({ current, set }: { current: Settings; set: (patch: Partial<Settings>) => void }) {
  const toggle = (key: "reveal" | "shuffle" | "ledger") => () => {
    set({ [key]: !current[key] });
  };
  return (
    <section aria-labelledby="s-study" className="rounded-2xl border border-line bg-surface p-6">
      <h2 id="s-study" className="m-0 mb-1.5 type-title-m text-xl">
        Study preferences
      </h2>
      <SwitchRow
        id="sw-reveal"
        label="Reveal answers instantly"
        help="Show the answer as soon as you pick a single-correct option"
        on={current.reveal}
        onToggle={toggle("reveal")}
      />
      <SwitchRow
        id="sw-shuffle"
        label="Shuffle options in practice"
        help="Change the option order each time you see a question"
        on={current.shuffle}
        onToggle={toggle("shuffle")}
      />
      <SwitchRow
        id="sw-ledger"
        label="Add misses to the mistake ledger"
        help="Wrong answers come back in review automatically"
        on={current.ledger}
        onToggle={toggle("ledger")}
      />
      <fieldset className="m-0 flex flex-wrap items-center justify-between gap-5 pt-4">
        <legend className="float-left">
          <span className="block font-semibold">Mock test pace</span>
          <span className="block type-body-s text-ink-muted">Time allowed per question in timed mode</span>
        </legend>
        <div className="db-seg db-seg-mono">
          {PACES.map(([value, label]) => (
            <label
              key={value}
              className="db-seg-item inline-flex cursor-pointer items-center has-checked:bg-surface has-checked:text-ink has-checked:shadow-raised has-focus-visible:outline-2 has-focus-visible:outline-accent"
            >
              <input
                type="radio"
                name="pace"
                className="sr-only"
                checked={current.pace === value}
                onChange={() => {
                  set({ pace: value });
                }}
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
    </section>
  );
}

function SaveBar(props: { dirty: boolean; justSaved: boolean; onDiscard: () => void; onSave: () => void }) {
  if (!props.dirty && !props.justSaved) return null;
  return (
    <output className="rise sticky bottom-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-ink py-3 pr-3 pl-5 text-surface shadow-pop">
      <span className="text-[15px]">{props.dirty ? "You have unsaved changes" : "Settings saved in this browser"}</span>
      {props.dirty && (
        <span className="flex gap-2">
          <button
            type="button"
            className="db-btn db-btn-sm border-ink-line bg-transparent text-surface"
            onClick={props.onDiscard}
          >
            Discard
          </button>
          <button type="button" className="db-btn db-btn-sm db-btn-inverse" onClick={props.onSave}>
            Save changes
          </button>
        </span>
      )}
    </output>
  );
}
