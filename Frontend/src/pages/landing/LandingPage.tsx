import { Navigate } from "react-router-dom";
import { LandingNav } from "../../components/landing/LandingNav";
import { HeroSection } from "../../components/landing/sections/HeroSection";
import { AboutSection } from "../../components/landing/sections/AboutSection";
import { SolutionsSection } from "../../components/landing/sections/SolutionsSection";
import { FeaturesSection } from "../../components/landing/sections/FeaturesSection";
import { PricingSection } from "../../components/landing/sections/PricingSection";
import { ContactSection } from "../../components/landing/sections/ContactSection";
import { LandingFooter } from "../../components/landing/sections/LandingFooter";
import { useAuth } from "../../hooks/useAuth";

export function LandingPage() {
  const { token } = useAuth();

  if (token) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="landing">
      <LandingNav />
      <main>
        <HeroSection />
        <AboutSection />
        <SolutionsSection />
        <FeaturesSection />
        <PricingSection />
        <ContactSection />
      </main>
      <LandingFooter />
    </div>
  );
}
