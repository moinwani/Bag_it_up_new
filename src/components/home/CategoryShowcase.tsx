"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const categories = [
  {
    name: "Tote Bags",
    description: "Effortless elegance for every day",
    image:
      "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=600&q=80",
    href: "/products?category=Tote%20Bags",
  },
  {
    name: "Leather Bags",
    description: "Timeless craftsmanship in premium leather",
    image:
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&q=80",
    href: "/products?category=Leather%20Bags",
  },
  {
    name: "Handbags",
    description: "Sophisticated silhouettes for every occasion",
    image:
      "https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=600&q=80",
    href: "/products?category=Handbags",
  },
  {
    name: "Luxury Collection",
    description: "Our most exquisite limited editions",
    image:
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&q=80",
    href: "/products?category=Luxury%20Collection",
  },
];

export function CategoryShowcase() {
  return (
    <section className="py-24 md:py-32 bg-white">
      <div className="max-w-[1440px] mx-auto px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <span className="text-luxury-gold text-xs tracking-[0.3em] uppercase font-medium mb-4 block">
            Our Collections
          </span>
          <h2 className="font-serif text-4xl md:text-5xl text-luxury-black mb-4">
            Crafted for Distinction
          </h2>
          <p className="text-luxury-taupe text-lg max-w-xl mx-auto">
            Explore our carefully curated categories, each designed for the
            modern connoisseur.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((category, index) => (
            <motion.div
              key={category.name}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.6, delay: index * 0.15 }}
            >
              <Link href={category.href} className="group block">
                <div className="relative overflow-hidden aspect-[3/4] mb-6">
                  <img
                    src={category.image}
                    alt={category.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors duration-500" />
                </div>
                <h3 className="font-serif text-xl text-luxury-black mb-2 group-hover:text-luxury-gold transition-colors">
                  {category.name}
                </h3>
                <p className="text-sm text-luxury-taupe mb-3">
                  {category.description}
                </p>
                <span className="text-xs tracking-[0.2em] uppercase font-medium text-luxury-gold flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  Explore <ArrowRight size={14} />
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
