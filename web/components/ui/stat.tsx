import type { Route } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import { cx } from "@/lib/cx.ts";

/** A stat tile: label, big number, optional unit and foot line. With `href` the whole tile is a link. */
export function Stat(props: {
  label: string;
  value: ReactNode;
  unit?: string;
  foot?: string;
  tone?: "accent" | "dark";
  href?: Route;
  children?: ReactNode;
}) {
  const className = cx("db-stat", props.tone !== undefined && `db-stat-${props.tone}`);
  const body = (
    <>
      <div className="db-stat-label">{props.label}</div>
      <div className="db-stat-value">
        <span className="db-stat-num">{props.value}</span>
        {props.unit !== undefined && <span className="db-stat-unit">{props.unit}</span>}
      </div>
      {props.foot !== undefined && <div className="db-stat-foot">{props.foot}</div>}
      {props.children}
    </>
  );
  return props.href === undefined ? (
    <div className={className}>{body}</div>
  ) : (
    <Link href={props.href} className={className}>
      {body}
    </Link>
  );
}
