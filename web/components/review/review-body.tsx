import { Suspense } from "react";

import { type LedgerItem, ledgerItems } from "./ledger-items.tsx";
import { Ledger } from "./ledger.tsx";
import { ReviewAside } from "./review-aside.tsx";

function BodyView({ items, guest }: { items: LedgerItem[]; guest: boolean }) {
  return (
    <div className="flex flex-wrap items-start gap-6">
      <Ledger items={items} guest={guest} />
      <ReviewAside items={items} />
    </div>
  );
}

async function LearnerBody() {
  const { guest, items } = await ledgerItems();
  return <BodyView items={items} guest={guest} />;
}

/** The ledger, filterable by course, with misses by week beside it. Reads the session, so it streams in. */
export function ReviewBody() {
  return (
    <Suspense fallback={<BodyView items={[]} guest={false} />}>
      <LearnerBody />
    </Suspense>
  );
}
