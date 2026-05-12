"use client";

import { HeroSection } from "@/components/home/HeroSection";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { CategoryShowcase } from "@/components/home/CategoryShowcase";
import { BestsellersSection } from "@/components/home/BestsellersSection";
import { NewArrivals } from "@/components/home/NewArrivals";
import { PromoBanner } from "@/components/home/PromoBanner";
import { Testimonials } from "@/components/home/Testimonials";
import { InstagramShowcase } from "@/components/home/InstagramShowcase";
import { Newsletter } from "@/components/home/Newsletter";

export default function HomePage() {
  return (
    <>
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
