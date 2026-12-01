import { type Gradable, grade, type Response } from "@drillbook/schema/grade";
import { type ReactNode, Suspense } from "react";

import { ButtonLink } from "@/components/ui/button.tsx";
import { courseHref, mockHref } from "@/lib/queries.ts";
import { gradable, requireWeek } from "@/lib/week.tsx";

type Props = Pick<PageProps<"/courses/[course]/week/[week]/mock/results">, "params" | "searchParams">;

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** Read one answer from the URL in the shape its question type grades (see resultsHref in ./mock.tsx). */
function responseOf(q: Gradable, raw: string | undefined): Response | undefined {
  if (raw === undefined || raw === "") return undefined;
  if (q.type === "msq") return raw.split(".");
  if (q.type === "mcq") return raw;
  return /^-?\d+$/u.test(raw) ? Number(raw) : undefined;
}

const shown = (q: Gradable, r: Response | undefined) => {
  if (r === undefined) return "Skipped";
  if (typeof r === "object") return r.map((k) => `(${k})`).join(", ");
  return q.type === "numeric" ? String(r) : `(${r})`;
};

/** A submitted mock graded on the server. The answers live in searchParams, which only exist at request time, so
 * the whole result streams in behind Suspense. */
export function MockResults(props: Props) {
  return (
    <Suspense>
      <Results {...props} />
    </Suspense>
  );
}

async function Results({ params, searchParams }: Props) {
  const [{ course: courseId, week: weekParam }, query] = await Promise.all([params, searchParams]);
  const { course, rows, md, week } = await requireWeek(courseId, weekParam);

  const results = rows.map((r) => {
    const q = gradable(r);
    const response = responseOf(q, one(query[`q${r.num}`]));
    const right = response !== undefined && grade(q, response);
    return {
      num: r.num,
      marks: r.marks,
      stem: md(r.stemMd),
      q,
      response,
      right,
      official: md(r.explanationOfficial),
      generated: md(r.explanationGenerated),
    };
  });
  const score = results.reduce((n, r) => n + (r.right ? r.marks : 0), 0);
  const max = results.reduce((n, r) => n + r.marks, 0);
  const used = Number(one(query.t) ?? 0);

  return (
    <div className="swap mx-auto flex w-full max-w-[1280px] flex-col gap-6 px-6 pt-12 pb-20">
      <section className="flex flex-wrap items-end justify-between gap-6 rounded-3xl bg-ink p-[clamp(24px,4vw,48px)] text-surface">
        <div>
          <div className="mb-2 type-mono-label text-on-ink-subtle">
            Your score · {course.title} · Week {week}
          </div>
          <div className="flex items-baseline gap-2.5">
            <span className="font-display text-[96px] leading-[0.9] font-extrabold tracking-[-0.04em]">{score}</span>
            <span className="font-display text-4xl font-bold text-on-ink-subtle">/ {max}</span>
          </div>
          <div aria-hidden="true" className="db-bubbles db-bubbles-md mt-5">
            {results.map((r) => (
              <span
                key={r.num}
                className={`db-bubble ${r.right ? "db-bubble-correct" : r.response === undefined ? "border-ink-line" : "db-bubble-wrong"}`}
              />
            ))}
          </div>
        </div>
        <div>
          <div className="type-mono-label text-on-ink-subtle">Time used</div>
          <div className="type-title-l text-[28px]">{clock(Number.isFinite(used) ? used : 0)}</div>
        </div>
      </section>
      <section aria-label="Answers" className="overflow-hidden rounded-2xl border border-line bg-surface">
        {results.map((r) => (
          <ResultRow key={r.num} {...r} yours={shown(r.q, r.response)} answer={shown(r.q, r.q.answer)} />
        ))}
      </section>
      <div className="flex flex-wrap gap-2.5">
        <ButtonLink href={mockHref(course.id, week)} variant="accent" className="min-h-control-lg px-5">
          Retake test
        </ButtonLink>
        <ButtonLink href="/review" variant="secondary" className="min-h-control-lg px-5">
          Review mistakes
        </ButtonLink>
        <ButtonLink href={courseHref(course.id)} variant="secondary" className="min-h-control-lg px-5">
          Back to course
        </ButtonLink>
      </div>
    </div>
  );
}

function ResultRow(props: {
  num: number;
  stem: ReactNode;
  right: boolean;
  response: Response | undefined;
  yours: string;
  answer: string;
  official: ReactNode;
  generated: ReactNode;
}) {
  const tone = props.right ? "bg-success" : props.response === undefined ? "bg-ring" : "bg-danger";
  return (
    <details className="group border-b border-panel px-5.5 py-4.5">
      <summary className="flex cursor-pointer list-none items-start gap-4 [&::-webkit-details-marker]:hidden">
        <span
          className={`flex size-8 flex-none items-center justify-center rounded-full font-mono text-xs text-surface ${tone}`}
        >
          {props.num}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="line-clamp-2 font-semibold [&_.md]:block [&_pre]:hidden">{props.stem}</div>
          <div className="flex flex-wrap gap-4 text-sm">
            <span className={props.right ? "text-success-ink" : "text-danger-ink"}>You: {props.yours}</span>
            <span className="text-success-ink">Answer: {props.answer}</span>
          </div>
        </div>
        <span className="flex-none text-ink-muted transition-transform group-open:rotate-180" aria-hidden="true">
          ▾
        </span>
      </summary>
      <div className="mt-4 ml-12 flex flex-col gap-3">
        {props.stem}
        {props.official !== null && (
          <section className="explanation">
            <h2 className="explanation-title m-0">Explanation</h2>
            {props.official}
          </section>
        )}
        {props.generated !== null && (
          <section className="explanation explanation-drillbook">
            <h2 className="explanation-title m-0">Drillbook explanation</h2>
            {props.generated}
          </section>
        )}
      </div>
    </details>
  );
}
