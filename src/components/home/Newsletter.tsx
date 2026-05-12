"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Send } from "lucide-react";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail("");
      setTimeout(() => setSubscribed(false), 4000);
    }
  };

  return (
    <section className="py-24 md:py-32 bg-luxury-black">
      <div className="max-w-[1440px] mx-auto px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
          className="max-w-2xl mx-auto text-center"
        >
          <span className="text-luxury-gold text-xs tracking-[0.3em] uppercase font-medium mb-6 block">
            Stay Connected
          </span>
          <h2 className="font-serif text-4xl md:text-5xl text-white mb-6">
            Join Our World
          </h2>
          <p className="text-white/50 text-lg mb-10 leading-relaxed">
            Subscribe to receive exclusive access to new collections, private
            sales, and the latest stories from the world of Bag It Up.
          </p>

          <form onSubmit={handleSubmit} className="max-w-md mx-auto">
            <div className="flex border-b border-white/20 focus-within:border-luxury-gold transition-colors">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="flex-1 bg-transparent py-4 px-0 text-white placeholder:text-white/30 outline-none text-base"
                required
              />
              <button
                type="submit"
                className="px-4 py-4 text-luxury-gold hover:text-white transition-colors"
                aria-label="Subscribe"
              >
                <Send size={18} />
              </button>
            </div>
            {subscribed && (
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-luxury-gold text-sm mt-4"
              >
                Welcome to the Bag It Up family. Expect something special soon.
              </motion.p>
            )}
          </form>
        </motion.div>
      </div>
    </section>
  );
}
