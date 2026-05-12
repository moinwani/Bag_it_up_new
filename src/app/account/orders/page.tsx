"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowLeft, Package, Search } from "lucide-react";

const demoOrders = [
  { id: "BIU-ABC123", date: "15 Oct 2024", status: "Delivered", total: 24900, items: 1 },
  { id: "BIU-DEF456", date: "02 Oct 2024", status: "Processing", total: 34900, items: 2 },
  { id: "BIU-GHI789", date: "20 Sep 2024", status: "Shipped", total: 18900, items: 1 },
  { id: "BIU-JKL012", date: "05 Sep 2024", status: "Delivered", total: 45900, items: 1 },
];

export default function OrdersPage() {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredOrders = demoOrders.filter(
    (o) => o.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-luxury-cream">
      <div className="max-w-[1440px] mx-auto px-8 py-12">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/account" className="text-luxury-taupe hover:text-luxury-black">
            <ArrowLeft size={18} />
          </Link>
          <h1 className="font-serif text-4xl text-luxury-black">My Orders</h1>
        </div>

        <div className="mb-8 max-w-sm">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-luxury-taupe" />
            <input
              type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by order number..."
              className="w-full pl-10 pr-4 py-3 bg-white border border-luxury-sand text-sm outline-none focus:border-luxury-gold"
            />
          </div>
        </div>

        <div className="bg-white luxury-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-luxury-sand bg-luxury-beige/30">
                  <th className="text-left py-4 px-6 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Order #</th>
                  <th className="text-left py-4 px-6 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Date</th>
                  <th className="text-left py-4 px-6 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Items</th>
                  <th className="text-left py-4 px-6 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Status</th>
                  <th className="text-right py-4 px-6 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Total</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="border-b border-luxury-sand hover:bg-luxury-beige/20 transition-colors">
                    <td className="py-4 px-6 text-luxury-black font-medium">{order.id}</td>
                    <td className="py-4 px-6 text-luxury-taupe">{order.date}</td>
                    <td className="py-4 px-6 text-luxury-taupe">{order.items}</td>
                    <td className="py-4 px-6">
                      <span className={`text-xs px-3 py-1 font-medium ${
                        order.status === "Delivered" ? "bg-green-50 text-green-700" :
                        order.status === "Processing" ? "bg-blue-50 text-blue-700" :
                        "bg-amber-50 text-amber-700"
                      }`}>{order.status}</span>
                    </td>
                    <td className="py-4 px-6 text-right text-luxury-black font-medium">&#8377;{order.total.toLocaleString("en-IN")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
