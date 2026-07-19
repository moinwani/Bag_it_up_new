"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Package, ShoppingBag, Users, TrendingUp, DollarSign, ArrowUp } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

interface Stats {
  totalProducts: number;
  totalOrders: number;
  totalCustomers: number;
  totalRevenue: number;
}

interface Order {
  id: string;
  order_number: string;
  total: number;
  status: string;
  created_at: string;
}

export default function AdminDashboard() {
  const { session } = useAuth();
  const [stats, setStats] = useState<Stats>({ totalProducts: 0, totalOrders: 0, totalCustomers: 0, totalRevenue: 0 });
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session) return;
    fetch("/api/admin/stats", {
      headers: { Authorization: `Bearer ${session.access_token}` },
    })
      .then((r) => r.json())
      .then((data) => {
        setStats(data.stats);
        setRecentOrders(data.recentOrders || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [session]);

  const statCards = [
    { label: "Total Revenue", value: `₹${stats.totalRevenue.toLocaleString("en-IN")}`, change: "+12.5%", icon: DollarSign },
    { label: "Total Orders", value: String(stats.totalOrders), change: "+8.2%", icon: ShoppingBag },
    { label: "Total Products", value: String(stats.totalProducts), change: `+${stats.totalProducts}`, icon: Package },
    { label: "Total Customers", value: String(stats.totalCustomers), change: "+15.3%", icon: Users },
  ];

  if (loading) {
    return <div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-luxury-gold border-t-transparent rounded-full animate-spin" /></div>;
  }

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white p-6 luxury-card"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 bg-luxury-beige flex items-center justify-center">
                <stat.icon size={18} className="text-luxury-gold" />
              </div>
              <span className="text-xs flex items-center gap-1 text-green-600">
                <ArrowUp size={12} /> {stat.change}
              </span>
            </div>
            <p className="text-2xl font-medium text-luxury-black mb-1">{stat.value}</p>
            <p className="text-xs text-luxury-taupe">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-6 luxury-card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-serif text-xl text-luxury-black">Recent Orders</h2>
            <Link href="/admin/orders" className="text-xs text-luxury-gold hover:underline">View All</Link>
          </div>
          {recentOrders.length === 0 ? (
            <div className="text-center py-12 text-luxury-taupe text-sm">No orders yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-luxury-sand">
                    <th className="text-left py-3 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Order</th>
                    <th className="text-left py-3 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Date</th>
                    <th className="text-right py-3 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Total</th>
                    <th className="text-right py-3 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id} className="border-b border-luxury-sand">
                      <td className="py-3 text-luxury-black font-medium">{order.order_number}</td>
                      <td className="py-3 text-luxury-taupe">{new Date(order.created_at).toLocaleDateString()}</td>
                      <td className="py-3 text-right text-luxury-black">₹{order.total.toLocaleString("en-IN")}</td>
                      <td className="py-3 text-right">
                        <span className={`text-xs px-2 py-1 ${
                          order.status === "delivered" ? "bg-green-50 text-green-700" :
                          order.status === "processing" ? "bg-blue-50 text-blue-700" :
                          order.status === "shipped" ? "bg-amber-50 text-amber-700" : "bg-gray-100 text-gray-600"
                        }`}>{order.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="bg-white p-6 luxury-card">
          <h2 className="font-serif text-xl text-luxury-black mb-6">Quick Links</h2>
          <div className="space-y-3">
            {[
              { label: "Add New Product", href: "/admin/products/new" },
              { label: "View All Orders", href: "/admin/orders" },
              { label: "Manage Categories", href: "/admin/categories" },
              { label: "Store Settings", href: "/admin/settings" },
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block p-4 border border-luxury-sand text-sm text-luxury-black hover:border-luxury-gold hover:text-luxury-gold transition-all"
              >
                {link.label} →
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
