import type { ReactNode } from "react";

/** A card for an empty ledger or review session: empty bubbles, a title, a line of text and an optional action. */
export function Empty({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-line bg-surface px-6 py-14 text-center">
      <div aria-hidden="true" className="db-bubbles">
        <span className="db-bubble size-3.5" />
        <span className="db-bubble size-3.5" />
        <span className="db-bubble size-3.5" />
        <span className="db-bubble size-3.5" />
      </div>
      <h2 className="m-0 type-title-m">{title}</h2>
      <p className="m-0 max-w-[440px] text-ink-muted">{children}</p>
      {action !== undefined && <div className="mt-2">{action}</div>}
    </div>
  );
}

/** An Empty card alone on a full-screen study page, for a review session with nothing to run. */
export function EmptyPage(props: { title: string; children: ReactNode; action: ReactNode }) {
  return (
    <main className="swap mx-auto w-full max-w-[720px] px-6 py-[clamp(48px,10vh,120px)]">
      <Empty {...props} />
    </main>
  );
}
