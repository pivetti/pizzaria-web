import { AboutSection } from "@/components/home/about-section";
import { BenefitsStrip } from "@/components/home/benefits-strip";
import { CategorySection } from "@/components/home/category-section";
import { DeliverySection } from "@/components/home/delivery-section";
import { DifferentialsSection } from "@/components/home/differentials-section";
import { FeaturedProductsSection } from "@/components/home/featured-products-section";
import { FinalCtaSection } from "@/components/home/final-cta-section";
import { HeroSection } from "@/components/home/hero-section";
import { LocationSection } from "@/components/home/location-section";
import { OrderingStepsSection } from "@/components/home/ordering-steps-section";
import { PromoSection } from "@/components/home/promo-section";
import { ReviewsSection } from "@/components/home/reviews-section";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <BenefitsStrip />
      <CategorySection />
      <FeaturedProductsSection />
      <PromoSection />
      <DifferentialsSection />
      <OrderingStepsSection />
      <AboutSection />
      <ReviewsSection />
      <DeliverySection />
      <LocationSection />
      <FinalCtaSection />
    </>
  );
}
