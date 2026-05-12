"use client";

import { motion } from "framer-motion";
import { Package, ShoppingBag, Users, TrendingUp, DollarSign, ArrowUp, ArrowDown } from "lucide-react";

const stats = [
  { label: "Total Revenue", value: "₹12,45,890", change: "+12.5%", up: true, icon: DollarSign },
  { label: "Total Orders", value: "1,234", change: "+8.2%", up: true, icon: ShoppingBag },
  { label: "Total Products", value: "48", change: "+5", up: true, icon: Package },
  { label: "Total Customers", value: "892", change: "+15.3%", up: true, icon: Users },
];

const recentOrders = [
  { id: "BIU-ABC123", customer: "Priya Sharma", date: "2024-10-15", total: "₹24,900", status: "Delivered" },
  { id: "BIU-DEF456", customer: "Ananya Patel", date: "2024-10-14", total: "₹34,900", status: "Processing" },
  { id: "BIU-GHI789", customer: "Meera Kapoor", date: "2024-10-13", total: "₹18,900", status: "Shipped" },
  { id: "BIU-JKL012", customer: "Kavita Reddy", date: "2024-10-12", total: "₹45,900", status: "Delivered" },
  { id: "BIU-MNO345", customer: "Riya Singh", date: "2024-10-11", total: "₹15,900", status: "Pending" },
];

export default function AdminDashboard() {
  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {stats.map((stat, index) => (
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
              <span className={`text-xs flex items-center gap-1 ${stat.up ? "text-green-600" : "text-red-600"}`}>
                {stat.up ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
                {stat.change}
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
            <a href="/admin/orders" className="text-xs text-luxury-gold hover:underline">View All</a>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-luxury-sand">
                  <th className="text-left py-3 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Order</th>
                  <th className="text-left py-3 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Customer</th>
                  <th className="text-left py-3 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Date</th>
                  <th className="text-right py-3 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Total</th>
                  <th className="text-right py-3 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.id} className="border-b border-luxury-sand">
                    <td className="py-3 text-luxury-black font-medium">{order.id}</td>
                    <td className="py-3 text-luxury-taupe">{order.customer}</td>
                    <td className="py-3 text-luxury-taupe">{order.date}</td>
                    <td className="py-3 text-right text-luxury-black">{order.total}</td>
                    <td className="py-3 text-right">
                      <span className={`text-xs px-2 py-1 ${
                        order.status === "Delivered" ? "bg-green-50 text-green-700" :
                        order.status === "Processing" ? "bg-blue-50 text-blue-700" :
                        order.status === "Shipped" ? "bg-amber-50 text-amber-700" :
                        "bg-gray-100 text-gray-600"
                      }`}>{order.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white p-6 luxury-card">
          <h2 className="font-serif text-xl text-luxury-black mb-6">Top Products</h2>
          <div className="space-y-4">
            {[
              { name: "The Signature Tote", sales: 156, revenue: "₹38,84,400" },
              { name: "Italian Leather Satchel", sales: 98, revenue: "₹34,20,200" },
              { name: "Executive Briefcase", sales: 87, revenue: "₹34,71,300" },
              { name: "The Milano", sales: 72, revenue: "₹20,80,800" },
            ].map((product, i) => (
              <div key={product.name} className="flex items-center gap-4 pb-4 border-b border-luxury-sand last:border-0 last:pb-0">
                <span className="text-2xl font-serif text-luxury-taupe/30">0{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-luxury-black truncate">{product.name}</p>
                  <p className="text-xs text-luxury-taupe">{product.sales} sales</p>
                </div>
                <span className="text-sm font-medium text-luxury-black">{product.revenue}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
