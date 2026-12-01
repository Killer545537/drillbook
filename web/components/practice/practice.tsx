"use client";

import type { Route } from "next";
import { type ReactNode, useState } from "react";

import { useSession } from "@/auth/session.ts";
import { recordPracticeAnswer } from "@/progress/actions.ts";

import { FocusBar, Sidebar } from "./chrome.tsx";
import { type Answer, BLANK, isRight, type PracticeQuestion, type Put, toResponse } from "./model.ts";
import { Footer, NumericAnswer, Options, QuestionHeader, Verdict } from "./parts.tsx";

export type { PracticeQuestion } from "./model.ts";

type Props = {
  questions: PracticeQuestion[];
  title: string;
  backHref: Route;
  backLabel: string;
  mockHref: Route;
  credit: ReactNode;
};

export function Practice(props: Props) {
  const { questions } = props;
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, Answer>>({});
  const signedIn = (useSession().data ?? null) !== null;
  const q = questions[idx];
  if (q === undefined) return null;

  const a = answers[q.num] ?? BLANK;
  const put: Put = (patch) => {
    const next = { ...a, ...patch };
    setAnswers({ ...answers, [q.num]: next });
    // A signed-in learner's checked answer is saved and graded again on the server; a guest's stays in the page.
    const response = toResponse(q, next);
    if (signedIn && next.checked && !a.checked && !Number.isNaN(response)) {
      void recordPracticeAnswer({ questionId: q.id, response });
    }
  };
  const results = questions.map((qq) => {
    const aa = answers[qq.num];
    return aa?.checked === true ? isRight(qq, aa) : undefined;
  });

  return (
    <>
      <FocusBar {...props} done={results.filter((r) => r !== undefined).length} total={questions.length} />
      <div className="mx-auto flex w-full max-w-[1280px] flex-wrap items-start gap-6 px-6 pt-8 pb-20">
        <main className="flex min-w-0 flex-[999_1_600px] flex-col gap-5 rounded-2xl border border-line bg-surface p-[clamp(20px,3vw,36px)]">
          <QuestionHeader q={q} position={idx + 1} total={questions.length} />
          <div key={q.num} className="swap flex flex-col gap-5">
            <div className="type-question">{q.stem}</div>
            {q.type === "msq" && !a.checked && (
              <p className="-mt-2 mb-0 type-body-s text-ink-subtle">Select all that apply, then check.</p>
            )}
            {q.options === null ? <NumericAnswer q={q} a={a} put={put} /> : <Options q={q} a={a} put={put} />}
            {a.checked && <Verdict q={q} right={isRight(q, a)} />}
          </div>
          <Footer q={q} a={a} put={put} idx={idx} total={questions.length} onMove={setIdx} backHref={props.backHref} />
        </main>
        <Sidebar results={results} idx={idx} onPick={setIdx} />
        <p className="m-0 basis-full type-caption text-ink-subtle">{props.credit}</p>
      </div>
    </>
  );
}
