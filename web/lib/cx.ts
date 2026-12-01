/** Joins class names, skipping the false and undefined ones a condition leaves behind. */
export const cx = (...classes: (string | false | undefined)[]) => classes.filter(Boolean).join(" ");
