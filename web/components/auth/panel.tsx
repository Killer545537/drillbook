import type { ReactNode } from "react";

/** The form column beside the aside: a heading, a line linking to the other auth page, then the form. */
export function AuthPanel({ title, prompt, children }: { title: string; prompt: ReactNode; children: ReactNode }) {
  return (
    <main className="flex flex-[1_1_520px] items-center justify-center px-6 py-12">
      <div className="flex w-full max-w-[400px] flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="m-0 font-display text-[40px] leading-[1.05] font-extrabold tracking-[-0.03em]">{title}</h1>
          <p className="m-0 text-ink-muted">{prompt}</p>
        </div>
        {children}
      </div>
    </main>
  );
}
