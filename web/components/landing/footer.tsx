import { GITHUB } from "@/lib/links.ts";

export function Footer() {
  return (
    <footer className="border-t border-line-faint">
      <div className="mx-auto flex max-w-[1200px] flex-wrap justify-between gap-5 px-6 pt-8 pb-12 text-sm text-ink-muted">
        <div className="flex max-w-[520px] flex-col gap-1.5">
          <span className="font-display text-lg font-extrabold text-ink">Drillbook</span>
          <span>
            An independent study tool. Not affiliated with, endorsed by or connected to NPTEL, IIT Madras or any IIT.
            NPTEL is a trademark of its respective owners.
          </span>
        </div>
        <div className="flex flex-wrap items-start gap-6">
          <a href={GITHUB}>GitHub</a>
        </div>
      </div>
    </footer>
  );
}
