import type { ComponentProps } from "react";

import { Field } from "@/components/ui/field.tsx";
import { PasswordInput } from "@/components/ui/input.tsx";

const NAMES = ["", "Weak", "Fair", "Good", "Strong"];
const BAR = ["bg-line", "bg-danger", "bg-accent", "bg-success", "bg-success-ink"];

function score(pw: string) {
  return [pw.length >= 8, /[a-z]/u.test(pw) && /[A-Z]/u.test(pw), /\d/u.test(pw), /[^A-Za-z0-9]/u.test(pw)].filter(
    Boolean,
  ).length;
}

/** New-password field with a four-step strength meter. */
export function NewPasswordField({
  error,
  input,
}: {
  error: string | undefined;
  input: Omit<ComponentProps<"input">, "type"> & { id: string; value: string };
}) {
  const s = score(input.value);
  const tone = s >= 3 ? "text-success-ink" : s === 2 ? "text-accent-ink" : "text-danger-ink";
  const help = `${input.id}-help`;
  return (
    <Field id={input.id} label="Password" error={error} className="gap-2">
      <PasswordInput
        {...input}
        autoComplete="new-password"
        placeholder="At least 8 characters"
        aria-describedby={[help, input["aria-describedby"]].filter(Boolean).join(" ")}
      />
      <div aria-hidden="true" className="grid grid-cols-4 gap-1.5">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`h-1 rounded-pill transition-colors duration-200 ${i < s ? BAR[s] : "bg-line"}`} />
        ))}
      </div>
      <div id={help} className="flex flex-wrap justify-between gap-3 text-[13px]">
        <span className="text-ink-subtle">Use 8+ characters with a number and mixed case.</span>
        <span className={`font-mono text-xs ${tone}`}>{input.value === "" ? "" : (NAMES[s] ?? "") || "Too short"}</span>
      </div>
    </Field>
  );
}
