import type { Route } from "next";
import { useRouter } from "next/navigation";
import { useRef } from "react";

import { useAuthState } from "@/auth/session.ts";
import { route } from "@/lib/route.ts";
import { submitMock } from "@/progress/actions.ts";

import type { Sel } from "./mock.tsx";

/** Each answered question's value as the results URL carries it: b, a.c (MSQ) or 64 (numeric). */
function encode(sel: Sel) {
  return Object.fromEntries(
    Object.entries(sel)
      .filter(([, keys]) => keys.some((k) => k !== ""))
      .map(([num, keys]) => [num, keys.join(".")]),
  );
}

/** Answers go in the results URL as q<num>=value; t = seconds used. */
function resultsHref(base: Route, sel: Sel, used: number) {
  const params = new URLSearchParams({ t: String(used) });
  for (const [num, value] of Object.entries(encode(sel))) params.set(`q${num}`, value);
  return route(`${base}/results?${params.toString()}`);
}

/** Ends a mock: a signed-in learner's test is graded and saved first, so the ledger and stats include it, then the
 * results page grades again from the URL (which also works for guests). Runs once, however often it's called: the
 * timer can fire again while the save is in flight. */
export function useFinish({ courseId, week, resultsBase }: { courseId: string; week: number; resultsBase: Route }) {
  const router = useRouter();
  // As in practice: only a known guest skips saving; the server ignores a guest's submission anyway.
  const guest = useAuthState() === "guest";
  const finished = useRef(false);
  return async (sel: Sel, used: number) => {
    if (finished.current) return;
    finished.current = true;
    if (!guest) await submitMock({ courseId, week, answers: encode(sel), seconds: used });
    router.push(resultsHref(resultsBase, sel, used));
  };
}
