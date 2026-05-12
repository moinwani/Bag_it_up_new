"use client";

import { motion } from "framer-motion";
import { Star, Quote } from "lucide-react";

const testimonials = [
  { name: "Priya Sharma", location: "Mumbai", text: "The craftsmanship of my Bag It Up tote is absolutely breathtaking. Every detail speaks of luxury and refinement.", rating: 5 },
  { name: "Ananya Patel", location: "Delhi", text: "I've never received so many compliments on a handbag before. The leather quality is exceptional.", rating: 5 },
  { name: "Meera Kapoor", location: "Bangalore", text: "From the unboxing experience to daily use, everything about this brand exudes luxury.", rating: 5 },
];

export function Testimonials() {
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
          <span className="text-luxury-gold text-[11px] sm:text-xs tracking-[0.3em] uppercase font-medium mb-3 sm:mb-4 block">Testimonials</span>
          <h2 className="font-serif text-[2rem] sm:text-4xl md:text-5xl text-luxury-black mb-3 sm:mb-4 leading-[1.1]">Words of Admiration</h2>
          <p className="text-luxury-taupe text-[15px] sm:text-lg max-w-xl mx-auto leading-relaxed">
            Our community of discerning clients share their experience.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="p-6 sm:p-8 luxury-card"
            >
              <Quote size={20} className="text-luxury-gold/20 mb-4 sm:mb-6" />
              <div className="flex gap-0.5 mb-3 sm:mb-4">
                {[...Array(t.rating)].map((_, j) => (<Star key={j} size={12} fill="#c9a96e" className="text-luxury-gold" />))}
              </div>
              <p className="text-[13px] sm:text-sm text-luxury-taupe leading-relaxed mb-5 sm:mb-6 italic">&ldquo;{t.text}&rdquo;</p>
              <div>
                <p className="font-serif text-[15px] sm:text-base text-luxury-black">{t.name}</p>
                <p className="text-[11px] sm:text-xs text-luxury-taupe mt-0.5">{t.location}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
