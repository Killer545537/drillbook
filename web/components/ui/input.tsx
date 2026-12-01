"use client";

import { type ComponentProps, useState } from "react";

import { cx } from "@/lib/cx.ts";

import { Icon } from "./icon.tsx";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cx("db-input", className)} {...props} />;
}

/** Password input with a show/hide toggle (the design system's revealable text field). */
export function PasswordInput(props: Omit<ComponentProps<"input">, "type">) {
  const [shown, setShown] = useState(false);
  return (
    <div className="db-field-control db-field-revealable">
      <Input {...props} type={shown ? "text" : "password"} />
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
