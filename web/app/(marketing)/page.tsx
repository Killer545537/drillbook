import type { Metadata } from "next";

import { Faq } from "@/components/landing/faq.tsx";
import { Features } from "@/components/landing/features.tsx";
import { FinalCta } from "@/components/landing/final-cta.tsx";
import { Hero } from "@/components/landing/hero.tsx";
import { HowItWorks } from "@/components/landing/how-it-works.tsx";
import { IncludesStrip } from "@/components/landing/includes-strip.tsx";
import { TryQuestion } from "@/components/landing/try-question.tsx";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Landing() {
  return (
    <>
      <Hero />
      <IncludesStrip />
      <HowItWorks />
      <TryQuestion />
      <Features />
      <Faq />
      <FinalCta />
    </>
  );
}
