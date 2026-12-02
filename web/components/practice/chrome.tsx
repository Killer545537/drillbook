import type { Route } from "next";
import Link from "next/link";

import { useAuthState } from "@/auth/session.ts";
import { AuthLink } from "@/components/auth/auth-link.tsx";
import { Icon } from "@/components/ui/icon.tsx";

import type { Mode } from "./model.ts";

/** The mode switch: the current mode, and links to the others. A review session spans weeks, so its Practice link
 * goes to the course library. */
function ModeSwitch({ mode, mockHref }: { mode: Mode; mockHref: Route }) {
  const modes = [
    { label: "Practice", href: mode === "practice" ? undefined : ("/courses" as const) },
    { label: "Review", href: mode === "review" ? undefined : ("/review" as const) },
    { label: "Timed", href: mockHref },
  ];
  return (
    <nav aria-label="Mode" className="db-seg">
      {modes.map((m) =>
        m.href === undefined ? (
          <span
            key={m.label}
            aria-current="page"
            className="db-seg-item inline-flex items-center bg-surface text-[13px] text-ink shadow-raised"
          >
            {m.label}
          </span>
        ) : (
          <Link key={m.label} href={m.href} className="db-seg-item inline-flex items-center text-[13px] no-underline">
            {m.label}
          </Link>
        ),
      )}
    </nav>
  );
}

/** The focused top bar for study modes: the way back, the title, the mode switch and progress through the set. */
export function FocusBar(props: {
  mode: Mode;
  title: string;
  backHref: Route;
  backLabel: string;
  mockHref: Route;
  done: number;
  total: number;
}) {
  return (
    <header className="border-b border-line-faint bg-surface">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-4 px-6 py-3">
        <Link
          href={props.backHref}
          className="inline-flex min-h-control-md items-center gap-2 text-sm font-medium text-ink-muted no-underline"
        >
          <Icon name="arrow-left" />
          <span className="hidden min-[860px]:inline">{props.backLabel}</span>
          <span className="min-[860px]:hidden">Back</span>
        </Link>
        <div className="min-w-[200px] flex-1 text-center type-title-s">{props.title}</div>
        <ModeSwitch mode={props.mode} mockHref={props.mockHref} />
      </div>
      <progress
        aria-label={props.mode === "review" ? "Review progress" : "Week progress"}
        value={props.done}
        max={props.total}
        className="block h-1 w-full appearance-none bg-panel [&::-moz-progress-bar]:bg-accent [&::-webkit-progress-bar]:bg-panel [&::-webkit-progress-value]:bg-accent [&::-webkit-progress-value]:transition-[width] [&::-webkit-progress-value]:duration-300"
      />
    </header>
  );
}

const paletteTone = (r: boolean | undefined, current: boolean) => {
  const ring = current ? "ring-2 ring-ink ring-offset-2" : "";
  if (r === true) return `border-transparent bg-success text-surface ${ring}`;
  if (r === false) return `border-transparent bg-danger text-surface ${ring}`;
  return current ? "border-transparent bg-ink text-surface" : "border-line-strong bg-surface text-ink-muted";
};

/** The answer-sheet palette and the right / to-review tallies. */
export function Sidebar({
  results,
  idx,
  onPick,
}: {
  results: (boolean | undefined)[];
  idx: number;
  onPick: (i: number) => void;
}) {
  const cells = results.map((r, n) => ({
    n,
    r,
    label: `Question ${n + 1}${r === undefined ? "" : r ? ", correct" : ", wrong"}`,
  }));
  return (
    <aside className="flex flex-[1_1_280px] flex-col gap-4">
      <div className="rounded-2xl border border-line bg-surface p-5.5">
        <h2 className="m-0 mb-3.5 type-title-s">Questions</h2>
        <div className="grid grid-cols-5 gap-2">
          {cells.map((c) => (
            <button
              key={c.n}
              type="button"
              aria-label={c.label}
              aria-current={c.n === idx ? "step" : undefined}
              className={`aspect-square min-h-control-md rounded-full border-[1.5px] font-mono text-[13px] ${paletteTone(c.r, c.n === idx)}`}
              onClick={() => {
                onPick(c.n);
              }}
            >
              {c.n + 1}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-success-soft p-4.5 text-success-ink">
          <div className="type-stat text-[30px]">{results.filter((r) => r === true).length}</div>
          <div className="mt-1.5 type-caption">correct</div>
        </div>
        <div className="rounded-xl bg-danger-soft p-4.5 text-danger-ink">
          <div className="type-stat text-[30px]">{results.filter((r) => r === false).length}</div>
          <div className="mt-1.5 type-caption">to review</div>
        </div>
      </div>
      <LedgerNote />
    </aside>
  );
}

/** Signed in, a miss is saved to the ledger; a guest is told to sign in to keep them. */
function LedgerNote() {
  const auth = useAuthState();
  if (auth === "loading") return null;
  const signedIn = auth === "signed-in";
  return (
    <p className="m-0 px-1 type-body-s text-ink-muted">
      {signedIn ? (
        <>
          Questions you get wrong go to your <Link href="/review">mistake ledger</Link> and come back when due.
        </>
      ) : (
        <>
          <AuthLink to="/sign-in">Sign in</AuthLink> to keep your answers: questions you get wrong then go to your
          mistake ledger.
        </>
      )}
    </p>
  );
}
