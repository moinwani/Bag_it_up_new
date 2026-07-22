import { HeroSection } from "@/components/home/HeroSection";
import { TrustStrip } from "@/components/home/TrustStrip";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { CategoryShowcase } from "@/components/home/CategoryShowcase";
import { BestsellersSection } from "@/components/home/BestsellersSection";
import { NewArrivals } from "@/components/home/NewArrivals";
import { PromoBanner } from "@/components/home/PromoBanner";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Store",
  name: "Bag It Up",
  description: "Quality women's bags and purses in Srinagar. Pay on delivery, cash or UPI.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://bagitup.com",
  priceRange: "₹500 - ₹4000",
  telephone: "+917780862658",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Lalbazar, near Eves Garden School",
    addressLocality: "Srinagar",
    addressRegion: "Jammu and Kashmir",
    addressCountry: "IN",
  },
};

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <HeroSection />
      <TrustStrip />
      <CategoryShowcase />
      <FeaturedProducts />
      <PromoBanner />
      <BestsellersSection />
      <NewArrivals />
    </>
  );
}
