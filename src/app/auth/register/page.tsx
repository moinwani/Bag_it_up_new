"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, Lock, User, ArrowRight } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

export default function RegisterPage() {
  const router = useRouter();
  const { supabase } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { error: authError } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: { data: { name: form.name, role: "user" } },
    });

    setLoading(false);

    if (authError) {
      setError(authError.message);
      return;
    }

    router.push("/auth/login?registered=true");
  };

  return (
    <div className="min-h-screen bg-luxury-cream flex items-center justify-center py-20">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md mx-auto px-8"
      >
        <div className="text-center mb-12">
          <Link href="/" className="inline-block mb-8">
            <h1 className="font-serif text-2xl tracking-[0.15em] text-luxury-black">
              BAG <span className="font-light">IT UP</span>
            </h1>
          </Link>
          <h2 className="font-serif text-3xl text-luxury-black mb-3">Create Account</h2>
          <p className="text-luxury-taupe text-sm">Join the world of Bag It Up</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white p-8 luxury-card space-y-5">
          {error && (
            <div className="p-3 bg-red-50 border border-red-100 text-red-600 text-sm">{error}</div>
          )}

          <div>
            <label className="block text-xs tracking-[0.1em] uppercase text-luxury-taupe mb-2">Full Name</label>
            <div className="relative">
              <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-luxury-taupe" />
              <input
                type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full pl-10 pr-4 py-3 border border-luxury-sand text-sm outline-none focus:border-luxury-gold transition-colors"
                placeholder="Your name" required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs tracking-[0.1em] uppercase text-luxury-taupe mb-2">Email</label>
            <div className="relative">
              <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-luxury-taupe" />
              <input
                type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full pl-10 pr-4 py-3 border border-luxury-sand text-sm outline-none focus:border-luxury-gold transition-colors"
                placeholder="you@example.com" required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs tracking-[0.1em] uppercase text-luxury-taupe mb-2">Password</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-luxury-taupe" />
              <input
                type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full pl-10 pr-4 py-3 border border-luxury-sand text-sm outline-none focus:border-luxury-gold transition-colors"
                placeholder="Min. 6 characters" required minLength={6}
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-luxury w-full flex items-center justify-center gap-2 disabled:opacity-50">
            {loading ? "Creating..." : <>Create Account <ArrowRight size={16} /></>}
          </button>

          <p className="text-center text-sm text-luxury-taupe">
            Already have an account?{" "}
            <Link href="/auth/login" className="text-luxury-gold hover:underline">Sign in</Link>
          </p>
        </form>
      </motion.div>
    </div>
  );
}
