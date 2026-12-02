"use client";

import type { Route } from "next";
import { type ReactNode, useState, useSyncExternalStore } from "react";

import { useAuthState } from "@/auth/session.ts";
import { noSubscribe } from "@/lib/settings.ts";
import { recordAnswer } from "@/progress/actions.ts";

import { FocusBar, Sidebar } from "./chrome.tsx";
import { type Answer, BLANK, isRight, type Mode, type PracticeQuestion, type Put, toResponse } from "./model.ts";
import { Footer, NumericAnswer, Options, QuestionHeader, Verdict } from "./parts.tsx";

export type { Mode, PracticeQuestion } from "./model.ts";

type Props = {
  questions: PracticeQuestion[];
  /** A week's practice, or a review session over the questions due today (which may span courses and weeks). */
  mode: Mode;
  title: string;
  backHref: Route;
  backLabel: string;
  mockHref: Route;
  /** The licence credit under the session, unless each question carries its own. */
  credit?: ReactNode;
};

export function Practice(props: Props) {
  const { questions, mode } = props;
  // A week's practice can open at a question: ?q=<number>, as search links. The server render (and a review, whose
  // numbers repeat across weeks) starts at the first question.
  const search = useSyncExternalStore(
    noSubscribe,
    () => window.location.search,
    () => "",
  );
  const linked =
    mode === "practice" ? questions.findIndex((qq) => String(qq.num) === new URLSearchParams(search).get("q")) : -1;
  // A question picked in the page holds until the URL changes (a search result for another question in this week).
  const [picked, setPicked] = useState<{ search: string; idx: number } | null>(null);
  const idx = picked?.search === search ? picked.idx : Math.max(linked, 0);
  const setIdx = (i: number) => {
    setPicked({ search, idx: i });
  };
  // Keyed by question id: a review session can hold the same question number from several weeks.
  const [answers, setAnswers] = useState<Record<number, Answer>>({});
  // Only a known guest skips saving; the server ignores a guest's answer anyway, so one checked while the session
  // is still loading is sent rather than lost.
  const guest = useAuthState() === "guest";
  const q = questions[idx];
  if (q === undefined) return null;

  const a = answers[q.id] ?? BLANK;
  const put: Put = (patch) => {
    const next = { ...a, ...patch };
    setAnswers({ ...answers, [q.id]: next });
    // A signed-in learner's checked answer is saved and graded again on the server; a guest's stays in the page.
    const response = toResponse(q, next);
    if (!guest && next.checked && !a.checked && !Number.isNaN(response)) {
      void recordAnswer({ questionId: q.id, response, mode });
    }
  };
  const results = questions.map((qq) => {
    const aa = answers[qq.id];
    return aa?.checked === true ? isRight(qq, aa) : undefined;
  });

  return (
    <>
      <FocusBar {...props} done={results.filter((r) => r !== undefined).length} total={questions.length} />
      <div className="mx-auto flex w-full max-w-[1280px] flex-wrap items-start gap-6 px-6 pt-8 pb-20">
        <main className="flex min-w-0 flex-[999_1_600px] flex-col gap-5 rounded-2xl border border-line bg-surface p-[clamp(20px,3vw,36px)]">
          <QuestionHeader q={q} position={idx + 1} total={questions.length} />
          <div key={q.id} className="swap flex flex-col gap-5">
            <div className="type-question">{q.stem}</div>
            {q.type === "msq" && !a.checked && (
              <p className="-mt-2 mb-0 type-body-s text-ink-subtle">Select all that apply, then check.</p>
            )}
            {q.options === null ? <NumericAnswer q={q} a={a} put={put} /> : <Options q={q} a={a} put={put} />}
            {a.checked && <Verdict q={q} right={isRight(q, a)} />}
          </div>
          <Footer
            q={q}
            a={a}
            put={put}
            idx={idx}
            total={questions.length}
            onMove={setIdx}
            backHref={props.backHref}
            finishLabel={mode === "review" ? "Back to ledger" : "Back to course"}
          />
        </main>
        <Sidebar results={results} idx={idx} onPick={setIdx} />
        <p className="m-0 basis-full type-caption text-ink-subtle">{q.credit ?? props.credit}</p>
      </div>
    </>
  );
}
