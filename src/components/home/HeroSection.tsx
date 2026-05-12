"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative h-[90svh] min-h-[600px] max-h-[900px] flex items-center overflow-hidden">
      <div className="absolute inset-0 luxury-gradient" />
      <div
        className="absolute inset-0 opacity-25"
        style={{ backgroundImage: "radial-gradient(circle at 50% 40%, rgba(201,169,110,0.12) 0%, transparent 70%)" }}
      />
      <div
        className="absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage: "url('https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=1920&q=80')",
          backgroundSize: "cover",
          backgroundPosition: "center 30%",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-luxury-black/60 via-transparent to-transparent" />

      <div className="relative w-full max-w-[1440px] mx-auto px-5 sm:px-8 pb-12 sm:pb-16">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          <span className="text-luxury-gold text-[11px] sm:text-xs tracking-[0.3em] uppercase font-medium mb-4 sm:mb-6 block">
            New Collection 2024
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="font-serif text-[2.6rem] leading-[1.02] sm:text-5xl md:text-6xl lg:text-8xl text-white mb-5 sm:mb-8"
        >
          The Art of<br />
          <span className="text-luxury-gold">Carrying</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="text-white/55 text-[15px] sm:text-lg leading-relaxed mb-8 sm:mb-10 max-w-md sm:max-w-lg"
        >
          Discover our exquisite collection of handcrafted luxury bags. Each piece tells a story of elegance and timeless sophistication.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="flex flex-col sm:flex-row gap-3 sm:gap-4"
        >
          <Link href="/products" className="btn-luxury bg-luxury-gold text-luxury-black active:bg-luxury-gold-dark sm:w-auto inline-flex items-center justify-center gap-2">
            Explore Collection <ArrowRight size={16} />
          </Link>
          <Link
            href="/products?category=Luxury%20Collection"
            className="btn-luxury-outline border-white/30 text-white active:bg-white active:text-luxury-black sm:w-auto inline-flex items-center justify-center gap-2"
          >
            Luxury Edit
          </Link>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 0.8 }}
        className="absolute bottom-6 sm:bottom-10 left-1/2 -translate-x-1/2 hidden sm:block"
      >
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="w-5 h-8 border-2 border-white/25 rounded-full flex justify-center pt-1.5"
        >
          <div className="w-1 h-2 bg-white/40 rounded-full" />
        </motion.div>
      </motion.div>
    </section>
  );
}
