import type { ReactNode } from "react";

import { NEW_ISSUE } from "@/lib/links.ts";

const FAQ = [
  [
    "Is Drillbook an official NPTEL product?",
    "No. Drillbook is an independent study site, not affiliated with or endorsed by NPTEL or the IITs.",
  ],
  [
    "Do I need an NPTEL account?",
    "No. Drillbook doesn’t connect to NPTEL at all. Open the site, pick a course and start practising.",
  ],
];

export function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-[1200px] px-6 pt-25 pb-10">
      <h2 className="m-0 mb-8 type-display-l">Questions, answered.</h2>
      <div className="flex flex-col border-t border-line">
        {FAQ.map(([q, a]) => (
          <FaqItem key={q} question={q ?? ""}>
            {a}
          </FaqItem>
        ))}
        <FaqItem question="My course isn’t listed. Can it be added?">
          Yes. <a href={NEW_ISSUE}>Raise an issue on GitHub</a> with the course name and its NPTEL course link, and it
          can be added to the library.
        </FaqItem>
      </div>
    </section>
  );
}

function FaqItem({ question, children }: { question: string; children: ReactNode }) {
  return (
    <details className="group border-b border-line">
      <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">
        {question}
        <span
          aria-hidden="true"
          className="text-2xl font-normal transition-transform duration-200 ease-out group-open:rotate-45"
        >
          +
        </span>
      </summary>
      <p className="m-0 mb-5.5 max-w-[920px] text-ink-muted">{children}</p>
    </details>
  );
}
