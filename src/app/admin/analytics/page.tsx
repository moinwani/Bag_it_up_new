"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { TrendingUp, DollarSign, ShoppingBag, Package } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

export default function AdminAnalyticsPage() {
  const { session } = useAuth();
  const [stats, setStats] = useState<any>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session) return;
    fetch("/api/admin/stats", {
      headers: { Authorization: `Bearer ${session.access_token}` },
    })
      .then((r) => r.json())
      .then((data) => {
        setStats(data.stats || {});
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [session]);

  if (loading) {
    return <div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-luxury-gold border-t-transparent rounded-full animate-spin" /></div>;
  }

  const cards = [
    { label: "Total Revenue", value: `₹${(stats.totalRevenue || 0).toLocaleString("en-IN")}`, icon: DollarSign },
    { label: "Total Orders", value: String(stats.totalOrders || 0), icon: ShoppingBag },
    { label: "Total Products", value: String(stats.totalProducts || 0), icon: Package },
    { label: "Total Customers", value: String(stats.totalCustomers || 0), icon: TrendingUp },
  ];

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {cards.map((card, i) => (
          <motion.div key={card.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="bg-white p-6 luxury-card">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 bg-luxury-beige flex items-center justify-center">
                <card.icon size={18} className="text-luxury-gold" />
              </div>
            </div>
            <p className="text-2xl font-medium text-luxury-black mb-1">{card.value}</p>
            <p className="text-xs text-luxury-taupe">{card.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 luxury-card">
          <h2 className="font-serif text-xl text-luxury-black mb-6">Quick Overview</h2>
          <div className="space-y-4">
            {[
              { label: "Products in Store", value: stats.totalProducts || 0 },
              { label: "Orders Placed", value: stats.totalOrders || 0 },
              { label: "Registered Customers", value: stats.totalCustomers || 0 },
              { label: "Revenue Generated", value: `₹${(stats.totalRevenue || 0).toLocaleString("en-IN")}` },
            ].map((item) => (
              <div key={item.label} className="flex justify-between items-center py-3 border-b border-luxury-sand last:border-0">
                <span className="text-sm text-luxury-taupe">{item.label}</span>
                <span className="text-sm font-medium text-luxury-black">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 luxury-card">
          <h2 className="font-serif text-xl text-luxury-black mb-6">Performance</h2>
          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-luxury-taupe">Products</span>
                <span className="text-luxury-black">{stats.totalProducts || 0}</span>
              </div>
              <div className="w-full bg-luxury-sand h-2">
                <div className="bg-luxury-gold h-2" style={{ width: `${Math.min(100, (stats.totalProducts || 0) * 2)}%` }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-luxury-taupe">Orders</span>
                <span className="text-luxury-black">{stats.totalOrders || 0}</span>
              </div>
              <div className="w-full bg-luxury-sand h-2">
                <div className="bg-luxury-gold h-2" style={{ width: `${Math.min(100, (stats.totalOrders || 0) * 5)}%` }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-luxury-taupe">Customers</span>
                <span className="text-luxury-black">{stats.totalCustomers || 0}</span>
              </div>
              <div className="w-full bg-luxury-sand h-2">
                <div className="bg-luxury-gold h-2" style={{ width: `${Math.min(100, (stats.totalCustomers || 0) * 3)}%` }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
