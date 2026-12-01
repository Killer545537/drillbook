import type { Route } from "next";
import Link from "next/link";
import type { ComponentProps } from "react";

import { cx } from "@/lib/cx.ts";

// The design system's db-btn. Extra classes (padding, a min height) still override it: components.css sits in the
// `components` cascade layer, below Tailwind's utilities.
export type ButtonLook = {
  variant?: "primary" | "secondary" | "accent" | "inverse" | "danger";
  size?: "sm" | "md" | "lg";
};

export function buttonClass({ variant, size }: ButtonLook, className?: string) {
  return cx("db-btn", variant !== undefined && `db-btn-${variant}`, size !== undefined && `db-btn-${size}`, className);
}

/** A <button>; `type` defaults to "button" so it never submits a form by accident. */
export function Button({ variant, size, className, type, ...props }: ButtonLook & ComponentProps<"button">) {
  return (
    <button
      type={type === "submit" ? "submit" : "button"}
      className={buttonClass({ variant, size }, className)}
      {...props}
    />
  );
}

/** A link styled as a button. */
export function ButtonLink({
  variant,
  size,
  className,
  ...props
}: ButtonLook & Omit<ComponentProps<"a">, "href"> & { href: Route }) {
  return <Link className={buttonClass({ variant, size }, className)} {...props} />;
}
