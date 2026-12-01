"use client";

import type { Route } from "next";
import Link from "next/link";
import { type ReactNode, useEffect, useEffectEvent, useState, useSyncExternalStore } from "react";

import { useSession } from "@/auth/session.ts";
import { Button } from "@/components/ui/button.tsx";
import { Icon } from "@/components/ui/icon.tsx";
import { noSubscribe, parseSettings, readSettings, storedSettings } from "@/lib/settings.ts";

import { Running } from "./running.tsx";
import { useFinish } from "./use-finish.ts";

/** A mock question carries no answer or explanation: those stay on the server until the test is submitted. */
export type MockQuestion = {
  num: number;
  type: "mcq" | "msq" | "numeric";
  stem: ReactNode;
  options: { key: string; md: ReactNode }[] | null;
};
export type Sel = Record<number, string[]>;

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

type Props = {
  courseId: string;
  week: number;
  questions: MockQuestion[];
  title: string;
  heading: string;
  backHref: Route;
  backLabel: string;
  resultsBase: Route;
};

export function Mock(props: Props) {
  const { questions, resultsBase, courseId, week } = props;
  const [limit, setLimit] = useState(0);
  const [left, setLeft] = useState(0);
  const [sel, setSel] = useState<Sel>({});
  const running = limit > 0;

  const finish = useFinish({ courseId, week, resultsBase });
  // An effect event reads the latest answers without making them a dependency of the timer.
  const timeUp = useEffectEvent(() => {
    void finish(sel, limit);
  });

  useEffect(() => {
    // At zero the test submits itself; until then, tick once a second.
    if (running && left <= 0) timeUp();
    const tick =
      running && left > 0
        ? setTimeout(() => {
            setLeft(left - 1);
          }, 1000)
        : undefined;
    return () => {
      clearTimeout(tick);
    };
  }, [running, left]);

  const start = () => {
    const total = questions.length * readSettings().pace;
    setLimit(total);
    setLeft(total);
  };
  const submit = () => {
    void finish(sel, limit - left);
  };

  return (
    <>
      <MockBar {...props} running={running} left={left} onSubmit={submit} />
      {running ? (
        <Running questions={questions} sel={sel} onSel={setSel} />
      ) : (
        <Intro count={questions.length} heading={props.heading} onStart={start} />
      )}
    </>
  );
}

function MockBar(props: {
  title: string;
  backHref: Route;
  backLabel: string;
  running: boolean;
  left: number;
  onSubmit: () => void;
}) {
  const urgent = props.left <= 60;
  return (
    <header className="border-b border-line-faint bg-surface">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-4 px-6 py-3">
        <Link
          href={props.backHref}
          className="inline-flex min-h-control-md items-center gap-2 text-sm font-medium text-ink-muted no-underline"
        >
          <Icon name="arrow-left" />
          <span className="hidden min-[860px]:inline">{props.backLabel}</span>
          <span className="min-[860px]:hidden">Back</span>
        </Link>
        <div className="min-w-[200px] flex-1 text-center type-title-s">{props.title}</div>
        {props.running ? (
          <div className="flex items-center gap-2.5">
            <span
              role="timer"
              aria-label="Time left"
              className={`inline-flex h-control-sm items-center gap-2 rounded-pill px-3.5 font-mono text-[15px] font-medium ${urgent ? "bg-danger-soft text-danger-ink" : "bg-panel text-ink"}`}
            >
              <Icon name="timer" />
              {clock(props.left)}
            </span>
            <Button variant="primary" size="md" className="rounded-md" onClick={props.onSubmit}>
              Submit test
            </Button>
          </div>
        ) : (
          <span aria-hidden="true" className="w-[120px]" />
        )}
      </div>
    </header>
  );
}

function Intro({ count, heading, onStart }: { count: number; heading: string; onStart: () => void }) {
  const pace = parseSettings(useSyncExternalStore(noSubscribe, storedSettings, () => null)).pace;
  const tiles = [
    [String(count), "questions"],
    [clock(count * pace), "minutes"],
    ["0", "negative marks"],
  ];
  const signedIn = (useSession().data ?? null) !== null;
  return (
    <div className="swap mx-auto flex w-full max-w-[1280px] flex-wrap items-start gap-6 px-6 pt-12 pb-20">
      <main className="flex min-w-0 flex-[999_1_560px] flex-col gap-7 rounded-3xl border border-line bg-surface p-[clamp(24px,4vw,48px)]">
        <div>
          <div className="mb-2 type-mono-label text-ink-subtle">Mock test</div>
          <h1 className="m-0 font-display text-[clamp(34px,4vw,48px)] leading-[1.02] font-extrabold tracking-[-0.03em]">
            {heading}
          </h1>
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-3">
          {tiles.map(([value, label]) => (
            <div key={label} className="rounded-[14px] bg-paper p-4.5">
              <div className="type-stat text-[34px]">{value}</div>
              <div className="mt-1.5 type-caption text-ink-subtle">{label}</div>
            </div>
          ))}
        </div>
        <ul className="m-0 flex flex-col gap-1.5 pl-5 text-ink-muted">
          <li>Answers and explanations stay hidden until you submit.</li>
          <li>Flag a question to come back to it before time runs out.</li>
          <li>When the timer hits zero, the test submits itself.</li>
        </ul>
        <div>
          <Button variant="accent" size="lg" className="px-6.5" onClick={onStart}>
            Start mock test
          </Button>
        </div>
      </main>
      <aside className="flex-[1_1_300px] rounded-2xl border border-line bg-surface p-5.5">
        <h2 className="m-0 mb-3.5 type-title-s">Past attempts</h2>
        <p className="m-0 type-body-s text-ink-muted">
          {signedIn ? (
            <>
              Your score is saved when you submit; see it on your <Link href="/profile">profile</Link>.
            </>
          ) : (
            <>
              <Link href="/sign-in">Sign in</Link> to keep your scores.
            </>
          )}
        </p>
      </aside>
    </div>
  );
}
