import { cx } from "@/lib/cx.ts";

/** A progress bar; `value` is a percentage from 0 to 100. */
export function Progress({
  value,
  tone = "ink",
  className,
}: {
  value: number;
  tone?: "ink" | "success" | "accent";
  className?: string;
}) {
  return (
    <div className={cx("db-progress", `db-progress-${tone}`, className)}>
      <div className="db-progress-fill" style={{ width: `${value}%` }} />
    </div>
  );
}
