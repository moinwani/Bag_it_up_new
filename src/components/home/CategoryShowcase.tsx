"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const categories = [
  { name: "Tote Bags", desc: "Effortless elegance", image: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=600&q=80", href: "/products?category=Tote%20Bags" },
  { name: "Leather Bags", desc: "Timeless craftsmanship", image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&q=80", href: "/products?category=Leather%20Bags" },
  { name: "Handbags", desc: "Sophisticated silhouettes", image: "https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=600&q=80", href: "/products?category=Handbags" },
  { name: "Luxury Collection", desc: "Exquisite limited editions", image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&q=80", href: "/products?category=Luxury%20Collection" },
];

export function CategoryShowcase() {
  return (
    <section className="py-16 sm:py-24 md:py-32 bg-white">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7 }}
          className="text-center mb-10 sm:mb-16"
        >
          <span className="text-luxury-gold text-[11px] sm:text-xs tracking-[0.3em] uppercase font-medium mb-3 sm:mb-4 block">
            Our Collections
          </span>
          <h2 className="font-serif text-[2rem] sm:text-4xl md:text-5xl text-luxury-black mb-3 sm:mb-4 leading-[1.1]">
            Crafted for Distinction
          </h2>
          <p className="text-luxury-taupe text-[15px] sm:text-lg max-w-xl mx-auto leading-relaxed">
            Explore our carefully curated categories, each designed for the modern connoisseur.
          </p>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
          {categories.map((cat, i) => (
            <motion.div
              key={cat.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
            >
              <Link href={cat.href} className="group block">
                <div className="relative overflow-hidden aspect-[3/4] mb-3 sm:mb-5">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover transition-transform duration-600 group-active:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-black/15 group-active:bg-black/8 transition-colors duration-400" />
                </div>
                <h3 className="font-serif text-[15px] sm:text-lg lg:text-xl text-luxury-black mb-1 group-active:text-luxury-gold transition-colors">
                  {cat.name}
                </h3>
                <p className="text-[11px] sm:text-xs text-luxury-taupe mb-2 sm:mb-3">{cat.desc}</p>
                <span className="text-[10px] sm:text-xs tracking-[0.2em] uppercase font-medium text-luxury-gold items-center gap-1.5 hidden sm:inline-flex opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  Explore <ArrowRight size={12} />
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
