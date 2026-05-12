"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Send } from "lucide-react";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) { setSubscribed(true); setEmail(""); setTimeout(() => setSubscribed(false), 4000); }
  };

  return (
    <section className="py-16 sm:py-24 md:py-32 bg-luxury-black">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7 }}
          className="max-w-2xl mx-auto text-center"
        >
          <span className="text-luxury-gold text-[11px] sm:text-xs tracking-[0.3em] uppercase font-medium mb-4 sm:mb-6 block">Stay Connected</span>
          <h2 className="font-serif text-[2rem] sm:text-4xl md:text-5xl text-white mb-4 sm:mb-6 leading-[1.1]">Join Our World</h2>
          <p className="text-white/45 text-[15px] sm:text-lg mb-8 sm:mb-10 leading-relaxed max-w-lg mx-auto">
            Subscribe to receive exclusive access to new collections, private sales, and the latest from Bag It Up.
          </p>

          <form onSubmit={handleSubmit} className="max-w-md mx-auto">
            <div className="flex border-b border-white/15 focus-within:border-luxury-gold transition-colors">
              <input
                type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="flex-1 bg-transparent py-3.5 sm:py-4 px-0 text-white placeholder:text-white/25 outline-none text-[15px] sm:text-base"
                required
              />
              <button type="submit" className="px-3 sm:px-4 py-3.5 sm:py-4 text-luxury-gold active:text-white transition-colors" aria-label="Subscribe">
                <Send size={17} />
              </button>
            </div>
            {subscribed && (
              <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="text-luxury-gold text-sm mt-4">
                Welcome to the Bag It Up family.
              </motion.p>
            )}
          </form>
        </motion.div>
      </div>
    </section>
  );
}
