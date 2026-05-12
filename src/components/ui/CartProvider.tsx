"use client";

import { ReactNode } from "react";
import { useCartStore } from "@/lib/store";

export function CartProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
