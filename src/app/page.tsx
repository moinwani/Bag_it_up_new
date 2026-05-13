import { HeroSection } from "@/components/home/HeroSection";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { CategoryShowcase } from "@/components/home/CategoryShowcase";
import { BestsellersSection } from "@/components/home/BestsellersSection";
import { NewArrivals } from "@/components/home/NewArrivals";
import { PromoBanner } from "@/components/home/PromoBanner";
import { Testimonials } from "@/components/home/Testimonials";
import { InstagramShowcase } from "@/components/home/InstagramShowcase";
import { Newsletter } from "@/components/home/Newsletter";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Store",
  name: "Bag It Up",
  description: "Luxury fashion bags and designer handbags crafted with premium materials.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://bagitup.com",
  image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=1200&q=80",
  priceRange: "₹₹₹",
  telephone: "+919876543210",
  address: {
    "@type": "PostalAddress",
    addressCountry: "IN",
  },
  sameAs: ["https://instagram.com"],
};

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <HeroSection />
      <CategoryShowcase />
      <FeaturedProducts />
      <PromoBanner />
      <BestsellersSection />
      <NewArrivals />
      <Testimonials />
      <InstagramShowcase />
      <Newsletter />
    </>
  );
}
