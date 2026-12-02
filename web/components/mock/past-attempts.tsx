import { type ReactNode, Suspense } from "react";

import { AuthLink } from "@/components/auth/auth-link.tsx";
import { weekMocks } from "@/progress/queries.ts";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const shortDate = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });

function Note({ children }: { children: ReactNode }) {
  return <p className="m-0 type-body-s text-ink-muted">{children}</p>;
}

async function LearnerAttempts({ courseId, week }: { courseId: string; week: number }) {
  const mocks = await weekMocks(courseId, week);
  if (mocks === null) {
    return (
      <Note>
        <AuthLink to="/sign-in">Sign in</AuthLink> to keep your scores.
      </Note>
    );
  }
  if (mocks.length === 0) return <Note>None yet. Your score is saved when you submit.</Note>;
  return (
    <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
      {mocks.map((m) => (
        <li key={m.id} className="flex justify-between gap-3 text-sm">
          <span className="text-ink-muted">
            {shortDate.format(m.submittedAt)} · {clock(m.seconds)}
          </span>
          <span className="font-mono">
            {m.score}/{m.maxScore}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** The mock intro's aside: this week's earlier scores for a signed-in learner. Reads the session, so it streams. */
export function PastAttempts({ courseId, week }: { courseId: string; week: number }) {
  return (
    <aside className="flex-[1_1_300px] rounded-2xl border border-line bg-surface p-5.5">
      <h2 className="m-0 mb-3.5 type-title-s">Past attempts</h2>
      <Suspense fallback={<Note>{"\u00A0"}</Note>}>
        <LearnerAttempts courseId={courseId} week={week} />
      </Suspense>
    </aside>
  );
}
