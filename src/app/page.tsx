import { Hero } from "@/components/landing/Hero";
import { Benefits, HowItWorks, Pricing, FinalCta, Footer } from "@/components/landing/Sections";

export default function LandingPage() {
  return (
    <main className="min-h-dvh bg-white">
      <Hero />
      <Benefits />
      <HowItWorks />
      <Pricing />
      <FinalCta />
      <Footer />
    </main>
  );
}
