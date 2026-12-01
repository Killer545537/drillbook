import type { LedgerItem } from "./ledger-items.tsx";

/** How many ledger questions each course week holds, most first. */
function missesByWeek(items: LedgerItem[]) {
  const counts = new Map<string, number>();
  for (const i of items)
    counts.set(`${i.course} · Week ${i.week}`, (counts.get(`${i.course} · Week ${i.week}`) ?? 0) + 1);
  return [...counts].toSorted((a, b) => b[1] - a[1]);
}

export function ReviewAside({ items }: { items: LedgerItem[] }) {
  const misses = missesByWeek(items);
  return (
    <aside className="flex flex-[1_1_280px] flex-col gap-4">
      <div className="rounded-2xl border border-line bg-surface p-5.5">
        <h2 className="m-0 mb-1 type-title-s">Misses by week</h2>
        {misses.length === 0 ? (
          <p className="m-0 type-caption text-ink-subtle">No misses yet.</p>
        ) : (
          <ul className="m-0 mt-3 flex list-none flex-col gap-2 p-0">
            {misses.map(([week, n]) => (
              <li key={week} className="flex justify-between gap-3 text-sm">
                <span className="min-w-0 truncate">{week}</span>
                <span className="flex-none font-mono text-xs text-accent-ink">{n}</span>
              </li>
            ))}
          </ul>
        )}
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
