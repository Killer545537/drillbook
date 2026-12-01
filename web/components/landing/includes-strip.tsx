export function IncludesStrip() {
  const items = ["Single-correct MCQs", "Multi-select", "Numerical answers", "Answers with explanations"];
  return (
    <section aria-label="What each course includes" className="mt-14 border-y border-line-faint bg-surface">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-center gap-x-9 gap-y-3.5 px-6 py-5.5 font-mono text-[13px] text-ink-muted">
        <span className="font-medium text-ink">Every course includes →</span>
        {items.map((item) => (
          <span key={item} className="flex items-center gap-9">
            {item}
            <span aria-hidden="true" className="text-line-strong">
              ●
            </span>
          </span>
        ))}
        <span>Weeks 0 – 12</span>
      </div>
    </section>
  );
}
