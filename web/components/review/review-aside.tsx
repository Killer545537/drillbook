export function ReviewAside() {
  return (
    <aside className="flex flex-[1_1_280px] flex-col gap-4">
      <div className="rounded-2xl border border-line bg-surface p-5.5">
        <h2 className="m-0 mb-1 type-title-s">Misses by week</h2>
        <p className="m-0 type-caption text-ink-subtle">No misses yet.</p>
      </div>
      <div className="rounded-2xl bg-ink p-5.5 text-surface">
        <h2 className="m-0 mb-2 type-title-s">How the ledger works</h2>
        <p className="m-0 type-body-s text-on-ink-muted">
          Miss a question and it lands here. Get it right in review and it comes back less often; miss it again and it’s
          due sooner.
        </p>
      </div>
    </aside>
  );
}
