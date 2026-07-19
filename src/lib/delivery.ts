// Single source of truth for delivery pricing — used by cart, checkout,
// and the server-side order total recomputation.
export const FREE_DELIVERY_THRESHOLD = 999;
export const DELIVERY_FEE = 49;

export function deliveryFeeFor(subtotal: number): number {
  return subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
}
