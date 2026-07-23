"use client";

import { Heart } from "lucide-react";
import { motion } from "framer-motion";
import { useWishlistStore } from "@/lib/store";

// Single interactive unit for every heart tap sitewide: the toggle, the
// spring "burst" micro-animation, and the save toast (via the store) all
// live here once instead of being re-implemented per card.
export function FavouriteHeart({ productId, size = 16, className = "" }: { productId: string; size?: number; className?: string }) {
  const isSaved = useWishlistStore((s) => s.items.includes(productId));
  const toggleFavourite = useWishlistStore((s) => s.toggleFavourite);

  return (
    <motion.button
      type="button"
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleFavourite(productId); }}
      whileTap={{ scale: 1.4 }}
      transition={{ type: "spring", stiffness: 400, damping: 10 }}
      className={className}
      aria-label={isSaved ? "Remove from My Favourites" : "Save to My Favourites"}
    >
      <Heart size={size} strokeWidth={1.5} fill={isSaved ? "#B8934A" : "none"} className={isSaved ? "text-luxury-gold" : "text-luxury-black"} />
    </motion.button>
  );
}
