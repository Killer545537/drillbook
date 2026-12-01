"use client";

import { type ReactNode, useState } from "react";

import { Icon } from "@/components/icon.tsx";

/** What a form field hands its input: the value, change and blur handlers, and the first error to show. */
export type FieldProps = {
  value: string;
  onChange: (v: string) => void;
  onBlur: () => void;
  error: string | undefined;
};

/** A labelled field with the design system's error state; the message is linked to the input by id. */
export function Field(props: {
  id: string;
  label: string;
  error: string | undefined;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`db-field ${props.className ?? ""} ${props.error === undefined ? "" : "db-field-error"}`}>
      <label htmlFor={props.id} className="db-field-label">
        {props.label}
      </label>
      {props.children}
      {props.error !== undefined && (
        <span id={`${props.id}-error`} className="db-field-hint">
          {props.error}
        </span>
      )}
    </div>
  );
}

/** Plain text, email or name input wired to a form field. */
export function TextInput(
  props: FieldProps & { id: string; type: "text" | "email"; autoComplete: string; placeholder: string },
) {
  return (
    <input
      id={props.id}
      className="db-input"
      type={props.type}
      autoComplete={props.autoComplete}
      placeholder={props.placeholder}
      value={props.value}
      aria-invalid={props.error !== undefined}
      aria-describedby={props.error === undefined ? undefined : `${props.id}-error`}
      onChange={(e) => {
        props.onChange(e.target.value);
      }}
      onBlur={props.onBlur}
    />
  );
}

/** Password input with a show/hide toggle (the design system's revealable TextField). */
export function PasswordField(
  props: FieldProps & { id: string; autoComplete: string; placeholder: string; describedBy?: string },
) {
  const [shown, setShown] = useState(false);
  const described = [props.describedBy, props.error === undefined ? undefined : `${props.id}-error`]
    .filter(Boolean)
    .join(" ");
  return (
    <div className="db-field-control db-field-revealable">
      <input
        id={props.id}
        className="db-input"
        type={shown ? "text" : "password"}
        autoComplete={props.autoComplete}
        placeholder={props.placeholder}
        value={props.value}
        aria-invalid={props.error !== undefined}
        aria-describedby={described === "" ? undefined : described}
        onChange={(e) => {
          props.onChange(e.target.value);
        }}
        onBlur={props.onBlur}
      />
      <button
        type="button"
        className="db-field-reveal"
        aria-label={shown ? "Hide password" : "Show password"}
        onClick={() => {
          setShown(!shown);
        }}
      >
        <Icon name={shown ? "eye-off" : "eye"} size={18} />
      </button>
    </div>
  );
}

const NAMES = ["", "Weak", "Fair", "Good", "Strong"];
const BAR = ["bg-line", "bg-danger", "bg-accent", "bg-success", "bg-success-ink"];

function score(pw: string) {
  return [pw.length >= 8, /[a-z]/u.test(pw) && /[A-Z]/u.test(pw), /\d/u.test(pw), /[^A-Za-z0-9]/u.test(pw)].filter(
    Boolean,
  ).length;
}

/** New-password field with a four-step strength meter. */
export function NewPasswordField(props: FieldProps) {
  const s = score(props.value);
  const tone = s >= 3 ? "text-success-ink" : s === 2 ? "text-accent-ink" : "text-danger-ink";
  return (
    <Field id="su-pw" label="Password" error={props.error} className="gap-2">
      <PasswordField
        {...props}
        id="su-pw"
        autoComplete="new-password"
        placeholder="At least 8 characters"
        describedBy="su-pw-help"
      />
      <div aria-hidden="true" className="grid grid-cols-4 gap-1.5">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`h-1 rounded-pill transition-colors duration-200 ${i < s ? BAR[s] : "bg-line"}`} />
        ))}
      </div>
      <div id="su-pw-help" className="flex flex-wrap justify-between gap-3 text-[13px]">
        <span className="text-ink-subtle">Use 8+ characters with a number and mixed case.</span>
        <span className={`font-mono text-xs ${tone}`}>{props.value === "" ? "" : (NAMES[s] ?? "") || "Too short"}</span>
      </div>
    </Field>
  );
}
