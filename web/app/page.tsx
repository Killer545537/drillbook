import type { Metadata } from "next";

import { Faq, Features, FinalCta, Footer, HowItWorks } from "./_landing/more.tsx";
import { Hero, IncludesStrip, LandingNav } from "./_landing/sections.tsx";
import { TryQuestion } from "./_landing/try-question.tsx";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Landing() {
  return (
    <div className="overflow-hidden">
      <LandingNav />
      <main>
        <Hero />
        <IncludesStrip />
        <HowItWorks />
        <TryQuestion />
        <Features />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}
