"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { User, Package, Heart, MapPin, LogOut, Settings } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useWishlistStore } from "@/lib/store";

const tabs = [
  { id: "overview", label: "Overview", icon: User },
  { id: "orders", label: "Orders", icon: Package, href: "/account/orders" },
  { id: "wishlist", label: "My Favourites", icon: Heart, href: "/account/wishlist" },
  { id: "addresses", label: "Addresses", icon: MapPin },
  { id: "settings", label: "Settings", icon: Settings },
];

interface Order {
  id: string; order_number: string; created_at: string; status: string; total: number;
}

export default function AccountPage() {
  const [activeTab, setActiveTab] = useState("overview");
  const router = useRouter();
  const { session, signOut } = useAuth();
  const wishlistCount = useWishlistStore((s) => s.items.length);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  useEffect(() => {
    if (!session) { setLoadingOrders(false); return; }
    fetch("/api/orders", { headers: { Authorization: `Bearer ${session.access_token}` } })
      .then((r) => r.json())
      .then((d) => { setOrders(d.orders || []); setLoadingOrders(false); })
      .catch(() => setLoadingOrders(false));
  }, [session]);

  return (
    <div className="min-h-screen bg-luxury-cream">
      <div className="max-w-[1440px] mx-auto px-8 py-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <h1 className="font-serif text-4xl text-luxury-black mb-2">My Account</h1>
          <p className="text-luxury-taupe text-sm mb-12">Manage your profile, orders, and favourites</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
          <div className="lg:col-span-1">
            <div className="bg-white p-6 luxury-card space-y-1">
              {tabs.map((tab) => {
                const isActive = activeTab === tab.id;
                const isLink = tab.href;
                const content = (
                  <button
                    onClick={() => tab.href ? null : setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-colors ${
                      isActive ? "bg-luxury-beige text-luxury-black font-medium" : "text-luxury-taupe hover:text-luxury-black hover:bg-luxury-beige/50"
                    }`}
                  >
                    <tab.icon size={16} />
                    {tab.label}
                  </button>
                );
                return isLink ? (
                  <Link key={tab.id} href={tab.href}>{content}</Link>
                ) : (
                  <span key={tab.id}>{content}</span>
                );
              })}
              <button onClick={() => { signOut(); router.push("/"); }} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-500 hover:bg-red-50 transition-colors mt-4">
                <LogOut size={16} /> Sign Out
              </button>
            </div>
          </div>

          <div className="lg:col-span-3">
            <div className="bg-white p-8 luxury-card">
              <h2 className="font-serif text-2xl text-luxury-black mb-8">Account Overview</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-10">
                {[
                  { icon: Package, label: "Total Orders", value: String(orders.length) },
                  { icon: Heart, label: "Favourites", value: String(wishlistCount) },
                ].map((stat) => (
                  <div key={stat.label} className="p-6 border border-luxury-sand text-center">
                    <stat.icon size={24} className="mx-auto mb-3 text-luxury-gold" />
                    <p className="text-2xl font-medium text-luxury-black mb-1">{stat.value}</p>
                    <p className="text-xs text-luxury-taupe">{stat.label}</p>
                  </div>
                ))}
              </div>

              <h3 className="text-xs tracking-[0.15em] uppercase font-medium text-luxury-black mb-6">Recent Orders</h3>
              {loadingOrders ? (
                <div className="flex justify-center py-10"><div className="w-6 h-6 border-2 border-luxury-gold border-t-transparent rounded-full animate-spin" /></div>
              ) : orders.length === 0 ? (
                <p className="text-luxury-taupe text-sm">No orders yet. <Link href="/products" className="text-luxury-gold hover:underline">Start shopping</Link>.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-luxury-sand">
                        <th className="text-left py-3 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Order</th>
                        <th className="text-left py-3 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Date</th>
                        <th className="text-left py-3 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Status</th>
                        <th className="text-right py-3 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.slice(0, 2).map((order) => (
                        <tr key={order.id} className="border-b border-luxury-sand">
                          <td className="py-4 text-luxury-black font-medium">{order.order_number}</td>
                          <td className="py-4 text-luxury-taupe">{new Date(order.created_at).toLocaleDateString()}</td>
                          <td className="py-4">
                            <span className={`text-xs px-2 py-1 ${
                              order.status === "delivered" ? "bg-luxury-sage/10 text-luxury-sage" : "bg-amber-50 text-amber-700"
                            }`}>{order.status}</span>
                          </td>
                          <td className="py-4 text-right text-luxury-black">&#8377;{order.total?.toLocaleString("en-IN")}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
