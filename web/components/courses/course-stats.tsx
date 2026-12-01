import { Progress } from "@/components/ui/progress.tsx";
import { Stat } from "@/components/ui/stat.tsx";
import { type CourseDetail, courseTotal } from "@/lib/queries.ts";

// ponytail: zeros until attempts and mock sessions are stored (build step 9).
export function CourseStats({ course }: { course: CourseDetail }) {
  return (
    <div className="mb-7 grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3">
      <Stat label="Practised" value={0} unit={`/ ${courseTotal(course)}`}>
        <Progress value={0} className="mt-3" />
      </Stat>
      <Stat label="Accuracy" value="—" foot="Answer a question to see it" />
      <Stat
        label="Due for review"
        value={0}
        unit="questions"
        foot="Open mistake ledger →"
        tone="accent"
        href="/review"
      />
      <Stat label="Best mock score" value="—" foot="No mock tests yet" tone="dark" />
    </div>
  );
}
