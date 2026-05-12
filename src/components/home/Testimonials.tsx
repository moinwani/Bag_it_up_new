"use client";

import { motion } from "framer-motion";
import { Star, Quote } from "lucide-react";

const testimonials = [
  {
    name: "Priya Sharma",
    location: "Mumbai",
    text: "The craftsmanship of my Bag It Up tote is absolutely breathtaking. Every detail speaks of luxury and refinement. It has become my signature piece.",
    rating: 5,
    image: "",
  },
  {
    name: "Ananya Patel",
    location: "Delhi",
    text: "I've never received so many compliments on a handbag before. The leather quality is exceptional, and the design is timeless. Pure elegance.",
    rating: 5,
    image: "",
  },
  {
    name: "Meera Kapoor",
    location: "Bangalore",
    text: "From the unboxing experience to the daily use, everything about this brand exudes luxury. The attention to detail is world-class.",
    rating: 5,
    image: "",
  },
  {
    name: "Kavita Reddy",
    location: "Hyderabad",
    text: "My vintage leather crossbody is the perfect blend of classic design and modern functionality. Worth every rupee for the quality you receive.",
    rating: 5,
    image: "",
  },
];

export function Testimonials() {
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
          <span className="text-luxury-gold text-xs tracking-[0.3em] uppercase font-medium mb-4 block">Testimonials</span>
          <h2 className="font-serif text-4xl md:text-5xl text-luxury-black mb-4">Words of Admiration</h2>
          <p className="text-luxury-taupe text-lg max-w-xl mx-auto">
            Our community of discerning clients share their experience with Bag It Up.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {testimonials.map((t, index) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.6, delay: index * 0.15 }}
              className="p-8 luxury-card"
            >
              <Quote size={24} className="text-luxury-gold/30 mb-6" />
              <div className="flex gap-1 mb-4">
                {[...Array(t.rating)].map((_, i) => (
                  <Star key={i} size={14} fill="#c9a96e" className="text-luxury-gold" />
                ))}
              </div>
              <p className="text-sm text-luxury-taupe leading-relaxed mb-6 italic">
                &ldquo;{t.text}&rdquo;
              </p>
              <div>
                <p className="font-serif text-base text-luxury-black">{t.name}</p>
                <p className="text-xs text-luxury-taupe mt-1">{t.location}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
