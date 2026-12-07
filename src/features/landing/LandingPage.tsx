"use client";

import { LandingNav } from "./LandingNav";
import { LandingFooter } from "./LandingFooter";
import { LandingScrollCtaPopup } from "./LandingScrollCtaPopup";
import { HeroSection } from "./sections/HeroSection";
import { ProblemsSection } from "./sections/ProblemsSection";
import { SolutionSection } from "./sections/SolutionSection";
import { FeaturesSection } from "./sections/FeaturesSection";
import { PricingSection } from "./sections/PricingSection";
import { CookieSettings } from "@/features/cookies";

/**
 * Public marketing landing — problems → solution → features → pricing.
 * Colors: cool gray surfaces + blue marketing accent (see globals landing tokens).
 */
export function LandingPage() {
  return (
    <div className="min-h-full bg-landing-surface text-text">
      <meta
        name="impact-site-verification"
        {...{ value: "a1382dd1-7347-4032-931b-fcea8b545d8b" }}
      />
      <LandingNav />
      <main>
        <HeroSection />
        <ProblemsSection />
        <SolutionSection />
        <FeaturesSection />
        <PricingSection />
      </main>
      <LandingFooter />
      <LandingScrollCtaPopup />
      <CookieSettings />
    </div>
  );
}
