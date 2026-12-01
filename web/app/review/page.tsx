import type { Metadata } from "next";
import { connection } from "next/server";

import { AppBar } from "@/components/app-bar.tsx";
import { Icon } from "@/components/icon.tsx";
import { listCourses } from "@/lib/queries.ts";

import { Ledger } from "./ledger.tsx";

export const metadata: Metadata = {
  title: "Mistake ledger",
  description: "The questions you got wrong, brought back for review when they are due.",
  robots: { index: false, follow: true },
};

export default async function ReviewPage() {
  await connection();
  const courses = await listCourses();
  return (
    <>
      <AppBar current="review" />
      <div className="mx-auto w-full max-w-[1280px] px-6 pt-10 pb-20">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-5">
          <div>
            <div className="mb-1.5 type-mono-label text-[13px] text-accent-ink">0 due today · 0 in ledger</div>
            <h1 className="m-0 type-display-m">Mistake ledger</h1>
          </div>
          <button type="button" disabled className="db-btn db-btn-lg db-btn-primary">
            Start review · 0 questions <Icon name="arrow-right" />
          </button>
        </div>
        <div className="flex flex-wrap items-start gap-6">
          <Ledger courses={courses.map((c) => c.title)} />
          <aside className="flex flex-[1_1_280px] flex-col gap-4">
            <div className="rounded-2xl border border-line bg-surface p-5.5">
              <h2 className="m-0 mb-1 type-title-s">Misses by week</h2>
              <p className="m-0 type-caption text-ink-subtle">No misses yet.</p>
            </div>
            <div className="rounded-2xl bg-ink p-5.5 text-surface">
              <h2 className="m-0 mb-2 type-title-s">How the ledger works</h2>
              <p className="m-0 type-body-s text-on-ink-muted">
                Miss a question and it lands here. Get it right in review and it comes back less often; miss it again
                and it’s due sooner.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
