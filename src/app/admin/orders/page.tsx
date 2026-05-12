"use client";

import { useState } from "react";
import { Search } from "lucide-react";

const orders = [
  { id: "BIU-ABC123", customer: "Priya Sharma", email: "priya@example.com", date: "2024-10-15", items: 2, total: "₹24,900", status: "Delivered", payment: "Paid" },
  { id: "BIU-DEF456", customer: "Ananya Patel", email: "ananya@example.com", date: "2024-10-14", items: 1, total: "₹34,900", status: "Processing", payment: "Paid" },
  { id: "BIU-GHI789", customer: "Meera Kapoor", email: "meera@example.com", date: "2024-10-13", items: 3, total: "₹18,900", status: "Shipped", payment: "Paid" },
  { id: "BIU-JKL012", customer: "Kavita Reddy", email: "kavita@example.com", date: "2024-10-12", items: 1, total: "₹45,900", status: "Delivered", payment: "Paid" },
  { id: "BIU-MNO345", customer: "Riya Singh", email: "riya@example.com", date: "2024-10-11", items: 2, total: "₹15,900", status: "Pending", payment: "Pending" },
];

const statusColors: Record<string, string> = {
  Delivered: "bg-green-50 text-green-700",
  Processing: "bg-blue-50 text-blue-700",
  Shipped: "bg-amber-50 text-amber-700",
  Pending: "bg-gray-100 text-gray-600",
  Cancelled: "bg-red-50 text-red-600",
};

export default function AdminOrdersPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const filtered = orders.filter((o) => {
    const matchesSearch =
      o.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.customer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "All" || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div>
      <div className="flex flex-wrap items-center gap-4 mb-8">
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-luxury-taupe" />
          <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search orders..." className="w-full pl-10 pr-4 py-2.5 bg-white border border-luxury-sand text-sm outline-none focus:border-luxury-gold" />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-4 py-2.5 bg-white border border-luxury-sand text-sm outline-none focus:border-luxury-gold">
          <option value="All">All Status</option>
          {["Pending", "Processing", "Shipped", "Delivered", "Cancelled"].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="bg-white luxury-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-luxury-sand bg-luxury-beige/30">
                <th className="text-left py-4 px-6 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Order</th>
                <th className="text-left py-4 px-6 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Customer</th>
                <th className="text-left py-4 px-6 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Date</th>
                <th className="text-left py-4 px-6 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Items</th>
                <th className="text-right py-4 px-6 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Total</th>
                <th className="text-left py-4 px-6 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Status</th>
                <th className="text-left py-4 px-6 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Payment</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((order) => (
                <tr key={order.id} className="border-b border-luxury-sand hover:bg-luxury-beige/20 transition-colors">
                  <td className="py-4 px-6 text-luxury-black font-medium">{order.id}</td>
                  <td className="py-4 px-6">
                    <p className="text-luxury-black">{order.customer}</p>
                    <p className="text-xs text-luxury-taupe">{order.email}</p>
                  </td>
                  <td className="py-4 px-6 text-luxury-taupe">{order.date}</td>
                  <td className="py-4 px-6 text-luxury-taupe">{order.items}</td>
                  <td className="py-4 px-6 text-right text-luxury-black font-medium">{order.total}</td>
                  <td className="py-4 px-6">
                    <span className={`text-xs px-3 py-1 font-medium ${statusColors[order.status]}`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <span className={`text-xs ${order.payment === "Paid" ? "text-green-700" : "text-amber-700"}`}>
                      {order.payment}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
