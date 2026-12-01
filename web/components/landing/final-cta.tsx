import { ButtonLink } from "@/components/ui/button.tsx";

import { grid } from "./grid.ts";

const CTA_BUBBLES = grid("..a.....f..f...f..", {
  a: "bg-accent",
  f: "bg-ink-line",
  ".": "border-[1.5px] border-ink-line",
});

export function FinalCta() {
  return (
    <section className="mx-auto max-w-[1200px] px-6 pt-25 pb-20">
      <div className="relative flex flex-col items-start gap-6 overflow-hidden rounded-3xl bg-ink p-[clamp(40px,6vw,80px)] text-surface">
        <div aria-hidden="true" className="absolute -top-10 -right-10 grid grid-cols-6 gap-3.5 opacity-50">
          {CTA_BUBBLES.map((cell) => (
            <span key={cell.id} className={`size-11 rounded-full ${cell.tone}`} />
          ))}
        </div>
        <h2 className="relative m-0 max-w-[720px] font-display text-[clamp(38px,5.4vw,68px)] leading-none font-extrabold tracking-[-0.035em]">
          Your exam is in the assignments. Start drilling them.
        </h2>
        <p className="relative m-0 max-w-[520px] text-lg text-on-ink-muted">
          Pick your course, open a week, start practising.
        </p>
        <div className="relative flex flex-wrap gap-3">
          <ButtonLink variant="inverse" size="lg" href="/courses">
            Browse courses
          </ButtonLink>
          <ButtonLink size="lg" className="border-ink-line text-surface" href="#try">
            Try a sample question
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
