"use client";

import { motion } from "framer-motion";
import { Camera } from "lucide-react";

const images = [
  "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=400&q=80",
  "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400&q=80",
  "https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=400&q=80",
  "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=400&q=80",
  "https://images.unsplash.com/photo-1598532163257-ae3c6b2524b6?w=400&q=80",
  "https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=400&q=80",
];

export function InstagramShowcase() {
  return (
    <section className="py-24 md:py-32 bg-luxury-cream">
      <div className="max-w-[1440px] mx-auto px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <span className="text-luxury-gold text-xs tracking-[0.3em] uppercase font-medium mb-4 block">Follow Us</span>
          <h2 className="font-serif text-4xl md:text-5xl text-luxury-black mb-4">
            @BagItUp
          </h2>
          <p className="text-luxury-taupe text-lg mb-6">
            Share your style with #BagItUpStyle
          </p>
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm tracking-[0.1em] uppercase font-medium text-luxury-black hover:text-luxury-gold transition-colors"
          >
            <Camera size={18} />
            Follow on Instagram
          </a>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {images.map((img, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="aspect-square overflow-hidden group cursor-pointer"
            >
              <img
                src={img}
                alt={`Instagram post ${index + 1}`}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors duration-300 flex items-center justify-center">
                <Camera size={24} className="text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
