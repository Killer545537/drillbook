import type { Route } from "next";
import { Suspense } from "react";

import { Button, ButtonLink } from "@/components/ui/button.tsx";
import { Icon } from "@/components/ui/icon.tsx";

import { ledgerItems } from "./ledger-items.tsx";

function HeaderView({ dueToday, total, href }: { dueToday: number; total: number; href: Route | undefined }) {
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
      {href === undefined ? (
        <Button variant="primary" size="lg" disabled>
          {label}
        </Button>
      ) : (
        <ButtonLink href={href} variant="primary" size="lg">
          {label}
        </ButtonLink>
      )}
    </div>
  );
}

// ponytail: "Start review" opens the week of the first question due today; answering there moves its card on. A
// dedicated review session over just the due questions can replace it.
async function LearnerHeader() {
  const { items } = await ledgerItems();
  const due = items.filter((i) => i.dueToday);
  return <HeaderView dueToday={due.length} total={items.length} href={due[0]?.href} />;
}

export function ReviewHeader() {
  return (
    <Suspense fallback={<HeaderView dueToday={0} total={0} href={undefined} />}>
      <LearnerHeader />
    </Suspense>
  );
}
