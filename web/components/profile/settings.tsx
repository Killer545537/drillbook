"use client";

import { useState, useSyncExternalStore } from "react";

import { Button, ButtonLink } from "@/components/ui/button.tsx";
import { noSubscribe, parseSettings, type Settings, storedSettings, writeSettings } from "@/lib/settings.ts";

const PACES: [number, string][] = [
  [60, "1:00"],
  [90, "1:30"],
  [120, "2:00"],
];

export function SettingsTab() {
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
        <ButtonLink href="/sign-in" variant="secondary" size="sm">
          Sign in
        </ButtonLink>
        <ButtonLink href="/sign-up" variant="primary" size="sm">
          Create account
        </ButtonLink>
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
          <Button size="sm" className="border-ink-line bg-transparent text-surface" onClick={props.onDiscard}>
            Discard
          </Button>
          <Button variant="inverse" size="sm" onClick={props.onSave}>
            Save changes
          </Button>
        </span>
      )}
    </output>
  );
}
