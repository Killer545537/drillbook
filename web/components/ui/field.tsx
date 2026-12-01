import type { ReactNode } from "react";

import { cx } from "@/lib/cx.ts";

/** The id of a field's error message, for the input's aria-describedby. */
export const errorId = (id: string) => `${id}-error`;

/** A labelled field with the design system's error state. Give the input inside the same `id`. */
export function Field(props: {
  id: string;
  label: string;
  error?: string | undefined;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cx("db-field", props.className, props.error !== undefined && "db-field-error")}>
      <label htmlFor={props.id} className="db-field-label">
        {props.label}
      </label>
      {props.children}
      {props.error !== undefined && (
        <span id={errorId(props.id)} className="db-field-hint">
          {props.error}
        </span>
      )}
    </div>
  );
}
