import { MdInline } from "@/lib/markdown.tsx";

import { type Sample, StudyModes } from "./study-modes.tsx";

// Written as the site's question markdown and rendered here on the server, so the math looks like it does in practice.
const md = (text: string) => <MdInline>{text}</MdInline>;

const SAMPLE: Sample = {
  stem: md(
    "Building a binary heap from an unsorted array of $n$ elements with bottom-up heapify takes, in the worst case:",
  ),
  options: [
    { key: "A", md: md(String.raw`$O(n \log n)$`) },
    { key: "B", md: md("$O(n)$") },
    { key: "C", md: md(String.raw`$O(\log n)$`) },
    { key: "D", md: md("$O(n^2)$") },
  ],
  correct: "B",
  wrong: md("Not quite — it’s $O(n)$."),
  explanation: md(
    String.raw`Most nodes sit near the leaves and sift down only a few levels. Summing the work level by level gives a series bounded by $2n$, so the build is linear — even though one sift-down can cost $O(\log n)$.`,
  ),
};

export function TryQuestion() {
  return (
    <section id="try" className="mx-auto max-w-[1200px] px-6 pt-25 pb-10">
      <div className="flex flex-wrap items-start gap-12">
        <div className="flex max-w-[420px] flex-[1_1_320px] flex-col gap-4.5 pt-3">
          <span className="type-mono-label text-accent-ink">Interactive</span>
          <h2 className="m-0 type-display-l">One deck, three ways to study.</h2>
          <p className="m-0 text-ink-muted">
            Practice mode reveals the answer as you go. Review mode works through only what you got wrong. Timed mode
            runs a full week as a mock test.
          </p>
          <p className="m-0 type-mono-body text-ink-subtle">Pick an option on the right to try it.</p>
        </div>
        <StudyModes sample={SAMPLE} />
      </div>
    </section>
  );
}
