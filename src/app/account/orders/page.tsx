"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

interface Order {
  id: string;
  order_number: string;
  created_at: string;
  status: string;
  total: number;
  items: any[];
}

export default function OrdersPage() {
  const { session } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (!session) { setLoading(false); return; }
    fetch("/api/orders", {
      headers: { Authorization: `Bearer ${session.access_token}` },
    })
      .then((r) => r.json())
      .then((d) => { setOrders(d.orders || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [session]);

  const filtered = orders.filter((o) =>
    o.order_number?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-luxury-cream">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 py-8 sm:py-12">
        <div className="flex items-center gap-3 sm:gap-4 mb-6 sm:mb-8">
          <Link href="/account" className="text-luxury-taupe hover:text-luxury-black">
            <ArrowLeft size={18} />
          </Link>
          <h1 className="font-serif text-2xl sm:text-4xl text-luxury-black">My Orders</h1>
        </div>

        <div className="mb-6 sm:mb-8 max-w-sm">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-luxury-taupe" />
            <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search orders..." className="w-full pl-9 pr-4 py-2.5 sm:py-3 bg-white border border-luxury-sand text-[15px] sm:text-sm outline-none focus:border-luxury-gold" />
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><div className="w-7 h-7 border-2 border-luxury-gold border-t-transparent rounded-full animate-spin" /></div>
        ) : !session ? (
          <div className="bg-white p-8 sm:p-12 text-center luxury-card">
            <p className="text-luxury-taupe mb-4">Sign in to view your orders.</p>
            <Link href="/auth/login" className="btn-luxury inline-block text-center">Sign In</Link>
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white p-8 sm:p-12 text-center luxury-card">
            <p className="text-luxury-taupe">No orders yet.</p>
            <Link href="/products" className="text-sm text-luxury-gold hover:underline mt-2 inline-block">Start Shopping</Link>
          </div>
        ) : (
          <div className="bg-white luxury-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-luxury-sand bg-luxury-beige/30">
                    <th className="text-left py-3 sm:py-4 px-4 sm:px-6 text-[10px] sm:text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Order</th>
                    <th className="text-left py-3 sm:py-4 px-4 sm:px-6 text-[10px] sm:text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Date</th>
                    <th className="text-left py-3 sm:py-4 px-4 sm:px-6 text-[10px] sm:text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Items</th>
                    <th className="text-left py-3 sm:py-4 px-4 sm:px-6 text-[10px] sm:text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Status</th>
                    <th className="text-right py-3 sm:py-4 px-4 sm:px-6 text-[10px] sm:text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((order) => (
                    <tr key={order.id} className="border-b border-luxury-sand hover:bg-luxury-beige/20 transition-colors">
                      <td className="py-3 sm:py-4 px-4 sm:px-6 text-luxury-black font-medium text-[13px] sm:text-sm">{order.order_number}</td>
                      <td className="py-3 sm:py-4 px-4 sm:px-6 text-luxury-taupe text-[12px] sm:text-sm">{new Date(order.created_at).toLocaleDateString()}</td>
                      <td className="py-3 sm:py-4 px-4 sm:px-6 text-luxury-taupe text-[12px] sm:text-sm">{order.items?.length || 0}</td>
                      <td className="py-3 sm:py-4 px-4 sm:px-6">
                        <span className={`text-[10px] sm:text-xs px-2 py-1 font-medium ${
                          order.status === "delivered" ? "bg-luxury-sage/10 text-luxury-sage" :
                          order.status === "processing" ? "bg-blue-50 text-blue-700" :
                          order.status === "shipped" ? "bg-amber-50 text-amber-700" : "bg-gray-100 text-gray-600"
                        }`}>{order.status}</span>
                      </td>
                      <td className="py-3 sm:py-4 px-4 sm:px-6 text-right text-luxury-black font-medium text-[13px] sm:text-sm">&#8377;{order.total?.toLocaleString("en-IN")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
