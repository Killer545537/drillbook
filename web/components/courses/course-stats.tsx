import { connection } from "next/server";
import { Suspense } from "react";

import { Progress } from "@/components/ui/progress.tsx";
import { Stat } from "@/components/ui/stat.tsx";
import { type CourseDetail, courseTotal } from "@/lib/queries.ts";
import { courseProgress } from "@/progress/queries.ts";

const percent = (part: number, whole: number) => (whole === 0 ? 0 : Math.round((part / whole) * 100));

function StatsView(props: {
  total: number;
  practised: number;
  accuracy: number | null;
  due: number;
  best: string | null;
}) {
  return (
    <div className="mb-7 grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3">
      <Stat label="Practised" value={props.practised} unit={`/ ${props.total}`}>
        <Progress value={percent(props.practised, props.total)} className="mt-3" />
      </Stat>
      <Stat
        label="Accuracy"
        value={props.accuracy === null ? "—" : `${props.accuracy}%`}
        foot={props.accuracy === null ? "Answer a question to see it" : "Of every answer in this course"}
      />
      <Stat
        label="Due for review"
        value={props.due}
        unit="questions"
        foot="Open mistake ledger →"
        tone="accent"
        href="/review"
      />
      <Stat
        label="Best mock score"
        value={props.best ?? "—"}
        foot={props.best === null ? "No mock tests yet" : "Your best timed week"}
        tone="dark"
      />
    </div>
  );
}

async function LearnerStats({ course }: { course: CourseDetail }) {
  const progress = await courseProgress(course.id);
  // The clock is request-time: keep the due count out of the prefetched App Shell.
  await connection();
  const now = Date.now();
  return (
    <StatsView
      total={courseTotal(course)}
      practised={progress?.latest.length ?? 0}
      accuracy={progress === null || progress.answered === 0 ? null : percent(progress.correct, progress.answered)}
      due={progress?.reviews.filter((r) => r.due.getTime() <= now).length ?? 0}
      best={progress?.best === undefined ? null : `${progress.best.score}/${progress.best.maxScore}`}
    />
  );
}

/** The course's four stat tiles. A signed-in learner's numbers stream in; until then, and for a guest, zeros. */
export function CourseStats({ course }: { course: CourseDetail }) {
  return (
    <Suspense fallback={<StatsView total={courseTotal(course)} practised={0} accuracy={null} due={0} best={null} />}>
      <LearnerStats course={course} />
    </Suspense>
  );
}
