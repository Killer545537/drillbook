import "katex/dist/katex.min.css";

/** A week's practice, mock and results pages, and the review session: full-screen, with their own chrome instead of
 * the app bar. They all render math, so KaTeX's stylesheet loads here once. */
export default function StudyLayout({ children }: LayoutProps<"/">) {
  return children;
}
