"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useWishlistStore } from "@/lib/store";

export function FavouriteToast() {
  const toast = useWishlistStore((s) => s.toast);
  const clearToast = useWishlistStore((s) => s.clearToast);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => clearToast(), 2000);
    return () => clearTimeout(t);
  }, [toast, clearToast]);

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-[60] bg-luxury-black text-white text-[13px] px-4 py-3 rounded-full shadow-lg whitespace-nowrap pointer-events-none"
        >
          {toast}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
