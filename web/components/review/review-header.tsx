import { Button } from "@/components/ui/button.tsx";
import { Icon } from "@/components/ui/icon.tsx";

// ponytail: counts are zero until attempts and review state are stored (build step 9).
export function ReviewHeader() {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-5">
      <div>
        <div className="mb-1.5 type-mono-label text-[13px] text-accent-ink">0 due today · 0 in ledger</div>
        <h1 className="m-0 type-display-m">Mistake ledger</h1>
      </div>
      <Button variant="primary" size="lg" disabled>
        Start review · 0 questions <Icon name="arrow-right" />
      </Button>
    </div>
  );
}
