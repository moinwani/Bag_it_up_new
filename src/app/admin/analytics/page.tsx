"use client";

import { motion } from "framer-motion";
import { TrendingUp, DollarSign, ShoppingBag, Package } from "lucide-react";

const monthlyData = [
  { month: "Jan", revenue: 245000, orders: 89 },
  { month: "Feb", revenue: 312000, orders: 102 },
  { month: "Mar", revenue: 289000, orders: 95 },
  { month: "Apr", revenue: 356000, orders: 118 },
  { month: "May", revenue: 412000, orders: 134 },
  { month: "Jun", revenue: 389000, orders: 126 },
  { month: "Jul", revenue: 445000, orders: 145 },
  { month: "Aug", revenue: 498000, orders: 162 },
  { month: "Sep", revenue: 467000, orders: 151 },
  { month: "Oct", revenue: 534000, orders: 178 },
];

const maxRevenue = Math.max(...monthlyData.map((d) => d.revenue));

const topCategories = [
  { name: "Leather Bags", sales: 423, revenue: "₹14,56,700" },
  { name: "Handbags", sales: 356, revenue: "₹10,89,400" },
  { name: "Tote Bags", sales: 298, revenue: "₹7,42,200" },
  { name: "Luxury Collection", sales: 145, revenue: "₹6,67,500" },
  { name: "Sling Bags", sales: 212, revenue: "₹3,37,800" },
];

export default function AdminAnalyticsPage() {
  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {[
          { label: "Monthly Revenue", value: "₹5,34,000", change: "+14.3%", icon: DollarSign },
          { label: "Orders This Month", value: "178", change: "+12.1%", icon: ShoppingBag },
          { label: "Avg. Order Value", value: "₹3,000", change: "+2.4%", icon: TrendingUp },
          { label: "Conversion Rate", value: "4.8%", change: "+0.6%", icon: Package },
        ].map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="bg-white p-6 luxury-card">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 bg-luxury-beige flex items-center justify-center">
                <stat.icon size={18} className="text-luxury-gold" />
              </div>
              <span className="text-xs text-green-600 font-medium">{stat.change}</span>
            </div>
            <p className="text-2xl font-medium text-luxury-black mb-1">{stat.value}</p>
            <p className="text-xs text-luxury-taupe">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-6 luxury-card">
          <h2 className="font-serif text-xl text-luxury-black mb-8">Revenue Overview</h2>
          <div className="flex items-end gap-4 h-64">
            {monthlyData.map((d) => (
              <div key={d.month} className="flex-1 flex flex-col items-center gap-2">
                <span className="text-xs text-luxury-taupe">₹{(d.revenue / 1000).toFixed(0)}k</span>
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${(d.revenue / maxRevenue) * 200}px` }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                  className="w-full bg-luxury-gold/20 relative overflow-hidden"
                >
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: "100%" }}
                    transition={{ duration: 1, delay: 0.4 }}
                    className="absolute bottom-0 w-full bg-luxury-gold"
                  />
                </motion.div>
                <span className="text-xs text-luxury-taupe">{d.month}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 luxury-card">
          <h2 className="font-serif text-xl text-luxury-black mb-6">Top Categories</h2>
          <div className="space-y-4">
            {topCategories.map((cat, i) => (
              <div key={cat.name} className="flex items-center gap-4 pb-4 border-b border-luxury-sand last:border-0 last:pb-0">
                <span className="text-2xl font-serif text-luxury-taupe/30">0{i + 1}</span>
                <div className="flex-1">
                  <p className="text-sm text-luxury-black">{cat.name}</p>
                  <p className="text-xs text-luxury-taupe">{cat.sales} sales</p>
                </div>
                <span className="text-sm font-medium text-luxury-black">{cat.revenue}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
