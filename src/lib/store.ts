"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { trackAddToCart } from "@/lib/analytics";

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  size?: string;
  color?: string;
}

// Same product in two colors is two separate cart lines.
const sameVariant = (a: CartItem, b: { productId: string; color?: string; size?: string }) =>
  a.productId === b.productId && a.color === b.color && a.size === b.size;

interface CartStore {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (productId: string, color?: string, size?: string) => void;
  updateQuantity: (productId: string, quantity: number, color?: string, size?: string) => void;
  clearCart: () => void;
  totalItems: () => number;
  totalPrice: () => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (item) => {
        // Central add_to_cart tracking: every add path (product page, tiles,
        // wishlist) lands here exactly once.
        trackAddToCart({ item_id: item.productId, item_name: item.name, price: item.price, quantity: item.quantity, item_variant: item.color });
        const items = get().items;
        const existing = items.find((i) => sameVariant(i, item));
        if (existing) {
          set({
            items: items.map((i) =>
              sameVariant(i, item)
                ? { ...i, quantity: i.quantity + item.quantity }
                : i
            ),
          });
        } else {
          set({ items: [...items, item] });
        }
      },
      removeItem: (productId, color, size) => {
        set({ items: get().items.filter((i) => !sameVariant(i, { productId, color, size })) });
      },
      updateQuantity: (productId, quantity, color, size) => {
        if (quantity <= 0) {
          get().removeItem(productId, color, size);
          return;
        }
        set({
          items: get().items.map((i) =>
            sameVariant(i, { productId, color, size }) ? { ...i, quantity } : i
          ),
        });
      },
      clearCart: () => set({ items: [] }),
      totalItems: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
      totalPrice: () =>
        get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    }),
    { name: "bagitup-cart" }
  )
);

interface WishlistStore {
  items: string[];
  addItem: (productId: string) => void;
  removeItem: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
}

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (productId) => {
        if (!get().items.includes(productId)) {
          set({ items: [...get().items, productId] });
        }
      },
      removeItem: (productId) => {
        set({ items: get().items.filter((id) => id !== productId) });
      },
      isInWishlist: (productId) => get().items.includes(productId),
    }),
    { name: "bagitup-wishlist" }
  )
);

interface AuthStore {
  user: { id: string; name: string; email: string; role: string } | null;
  token: string | null;
  refreshToken: string | null;
  setUser: (user: AuthStore["user"], token: string, refreshToken?: string) => void;
  logout: () => void;
  isAdmin: () => boolean;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      refreshToken: null,
      setUser: (user, token, refreshToken) => set({ user, token, refreshToken }),
      logout: () => set({ user: null, token: null, refreshToken: null }),
      isAdmin: () => get().user?.role === "admin",
    }),
    { name: "bagitup-auth" }
  )
);
