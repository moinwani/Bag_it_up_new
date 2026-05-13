"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface Banner {
  id: string; title: string; subtitle: string; image: string; link: string; position: string; is_active: boolean;
}

export function PromoBanner() {
  const [banner, setBanner] = useState<Banner | null>(null);

  useEffect(() => {
    fetch("/api/banners")
      .then((r) => r.json())
      .then((d) => {
        const promo = (d.banners || []).find((b: Banner) => b.position === "promo" && b.is_active !== false);
        setBanner(promo || null);
      })
      .catch(() => {});
  }, []);

  const title = banner?.title || "The Artisan Collection";
  const subtitle = banner?.subtitle || "Each piece meticulously handcrafted by master artisans using centuries-old techniques and the finest materials.";
  const link = banner?.link || "/products?category=Luxury%20Collection";

  return (
    <section className="relative py-16 sm:py-24 md:py-32 overflow-hidden">
      <div className="absolute inset-0 bg-luxury-black" />
      {banner?.image && (
        <div className="absolute inset-0 opacity-15" style={{ backgroundImage: `url('${banner.image}')`, backgroundSize: "cover", backgroundPosition: "center" }} />
      )}
      {!banner?.image && (
        <div className="absolute inset-0 opacity-12" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=1920&q=80')", backgroundSize: "cover", backgroundPosition: "center" }} />
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-luxury-black via-transparent to-luxury-black" />

      <div className="relative max-w-[1440px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-10 sm:gap-12">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="max-w-lg text-center lg:text-left"
          >
            <span className="text-luxury-gold text-[11px] sm:text-xs tracking-[0.3em] uppercase font-medium mb-3 sm:mb-4 block">Limited Edition</span>
            <h2 className="font-serif text-[2rem] sm:text-4xl md:text-5xl text-white mb-4 sm:mb-6 leading-[1.1]">{title}</h2>
            <p className="text-white/45 text-[14px] sm:text-base leading-relaxed mb-6 sm:mb-8">{subtitle}</p>
            <Link href={link} className="btn-luxury bg-luxury-gold text-luxury-black active:bg-luxury-gold-dark sm:w-auto inline-flex items-center justify-center gap-2">
              Discover More <ArrowRight size={16} />
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="flex gap-2 sm:gap-4 shrink-0"
          >
            <div className="w-24 h-36 sm:w-36 sm:h-52 md:w-52 md:h-72 overflow-hidden"><img src="https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=400&q=80" alt="" className="w-full h-full object-cover" loading="lazy" /></div>
            <div className="w-24 h-36 sm:w-36 sm:h-52 md:w-52 md:h-72 overflow-hidden mt-6 sm:mt-8"><img src="https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400&q=80" alt="" className="w-full h-full object-cover" loading="lazy" /></div>
            <div className="w-24 h-36 sm:w-36 sm:h-52 md:w-52 md:h-72 overflow-hidden mt-12 sm:mt-16"><img src="https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=400&q=80" alt="" className="w-full h-full object-cover" loading="lazy" /></div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
