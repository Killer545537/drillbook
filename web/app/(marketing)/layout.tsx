import "katex/dist/katex.min.css";
import { Footer } from "@/components/landing/footer.tsx";
import { LandingNav } from "@/components/landing/nav.tsx";

/** The landing. Its sample questions render math like the study pages do, so it loads KaTeX's stylesheet too. */
export default function MarketingLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="overflow-hidden">
      <LandingNav />
      <main>{children}</main>
      <Footer />
    </div>
  );
}
