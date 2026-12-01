import { Footer } from "@/components/landing/footer.tsx";
import { LandingNav } from "@/components/landing/nav.tsx";

export default function MarketingLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="overflow-hidden">
      <LandingNav />
      <main>{children}</main>
      <Footer />
    </div>
  );
}
