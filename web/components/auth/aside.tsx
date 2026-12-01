import type { ReactNode } from "react";

import { Icon } from "@/components/ui/icon.tsx";
import { Logo } from "@/components/ui/logo.tsx";

// The answer-sheet bubbles behind the sign-in copy: c = correct, a = accent, . = empty.
const SHEET = ".c...c....a.c..c......c.".split("").map((c, id) => ({
  id,
  tone: c === "c" ? "bg-success" : c === "a" ? "bg-accent" : "border-[1.5px] border-ink-line",
}));

/** The dark panel beside the sign-in and sign-up forms; hidden at phone width. */
export function AuthAside({ title, children }: { title: string; children: ReactNode }) {
  return (
    <aside className="relative hidden flex-[1_1_480px] flex-col justify-between gap-12 overflow-hidden bg-ink p-12 text-surface min-[900px]:flex">
      <Logo onDark size={30} />
      <div className="flex max-w-[460px] flex-col gap-6">
        <h2 className="m-0 font-display text-[52px] leading-none font-extrabold tracking-[-0.035em]">{title}</h2>
        {children}
      </div>
      <div className="type-mono-label text-on-ink-subtle normal-case">
        Independent study site · Not affiliated with NPTEL
      </div>
    </aside>
  );
}

function BubbleSheet() {
  return (
    <div aria-hidden="true" className="grid grid-cols-[repeat(8,28px)] gap-3">
      {SHEET.map((cell) => (
        <span key={cell.id} className={`size-7 rounded-full ${cell.tone}`} />
      ))}
    </div>
  );
}

function Benefits({ items }: { items: string[] }) {
  return (
    <ul className="m-0 flex list-none flex-col gap-4 p-0 text-on-ink-muted">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-3.5">
          <span className="flex size-6 flex-none items-center justify-center rounded-full bg-accent text-surface">
            <Icon name="check" size={12} stroke={3} />
          </span>
          {item}
        </li>
      ))}
    </ul>
  );
}

export function Divider() {
  return (
    <div className="flex items-center gap-3 font-mono text-xs text-ink-subtle">
      <span className="h-px flex-1 bg-line" />
      OR WITH EMAIL
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}

export function SignInAside() {
  return (
    <AuthAside title="Pick up exactly where you left off.">
      <p className="m-0 text-[17px] text-on-ink-muted">
        Your progress, mistake ledger and mock-test history are waiting for you.
      </p>
      <BubbleSheet />
    </AuthAside>
  );
}

const BENEFITS = [
  "A mistake ledger that brings back what you miss",
  "Week-by-week progress for every course you study",
  "Timed mock tests with your past scores",
];

export function SignUpAside() {
  return (
    <AuthAside title="Save your progress across every course.">
      <Benefits items={BENEFITS} />
    </AuthAside>
  );
}
