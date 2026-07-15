import HeroSection        from './landing/HeroSection';
import FeaturesSection    from './landing/FeaturesSection';
import HowItWorksSection  from './landing/HowItWorksSection';
import ComparisonSection  from './landing/ComparisonSection';
import TestimonialsSection from './landing/TestimonialsSection';
import PricingSection     from './landing/PricingSection';
import FAQSection         from './landing/FAQSection';
import CTASection         from './landing/CTASection';
import Footer             from './landing/Footer';

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <FeaturesSection />
      <HowItWorksSection />
      <ComparisonSection />
      <TestimonialsSection />
      <PricingSection />
      <FAQSection />
      <CTASection />
      <Footer />
    </>
  );
}
