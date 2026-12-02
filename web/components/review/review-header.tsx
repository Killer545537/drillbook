import { Suspense } from "react";

import { Button, ButtonLink } from "@/components/ui/button.tsx";
import { Icon } from "@/components/ui/icon.tsx";

import { ledgerItems } from "./ledger-items.tsx";

function HeaderView({ dueToday, total }: { dueToday: number; total: number }) {
  const label = (
    <>
      Start review · {dueToday} {dueToday === 1 ? "question" : "questions"} <Icon name="arrow-right" />
    </>
  );
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-5">
      <div>
        <div className="mb-1.5 type-mono-label text-[13px] text-accent-ink">
          {dueToday} due today · {total} in ledger
        </div>
        <h1 className="m-0 type-display-m">Mistake ledger</h1>
      </div>
      {dueToday === 0 ? (
        <Button variant="primary" size="lg" disabled>
          {label}
        </Button>
      ) : (
        <ButtonLink href="/review/session" variant="primary" size="lg">
          {label}
        </ButtonLink>
      )}
    </div>
  );
}

async function LearnerHeader() {
  const { items } = await ledgerItems();
  return <HeaderView dueToday={items.filter((i) => i.dueToday).length} total={items.length} />;
}

/** The ledger's counts, and "Start review", which opens a session over the questions due today. */
export function ReviewHeader() {
  return (
    <Suspense fallback={<HeaderView dueToday={0} total={0} />}>
      <LearnerHeader />
    </Suspense>
  );
}
