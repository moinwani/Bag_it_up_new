"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

interface Order {
  id: string;
  order_number: string;
  total: number;
  status: string;
  payment_status: string;
  items: any[];
  shipping_address: any;
  created_at: string;
}

const statusColors: Record<string, string> = {
  delivered: "bg-green-50 text-green-700",
  processing: "bg-blue-50 text-blue-700",
  shipped: "bg-amber-50 text-amber-700",
  pending: "bg-gray-100 text-gray-600",
  cancelled: "bg-red-50 text-red-600",
};

export default function AdminOrdersPage() {
  const { session } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session) return;
    fetch("/api/admin/orders?limit=100", {
      headers: { Authorization: `Bearer ${session.access_token}` },
    })
      .then((r) => r.json())
      .then((data) => {
        setOrders(data.orders || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [session]);

  const handleStatusUpdate = async (orderId: string, newStatus: string) => {
    if (!session) return;
    const prev = orders.find((o) => o.id === orderId)?.status;
    setOrders(orders.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)));
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ orderId, status: newStatus }),
      });
      if (!res.ok) throw new Error("Failed");
    } catch {
      setOrders(orders.map((o) => (o.id === orderId ? { ...o, status: prev! } : o)));
      alert("Failed to update order status.");
    }
  };

  const filtered = orders.filter((o) => {
    const matchesSearch = o.order_number.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "All" || o.status === statusFilter.toLowerCase();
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

      {loading ? (
        <div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-luxury-gold border-t-transparent rounded-full animate-spin" /></div>
      ) : filtered.length === 0 ? (
        <div className="bg-white p-12 text-center text-luxury-taupe">No orders found.</div>
      ) : (
        <div className="bg-white luxury-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-luxury-sand bg-luxury-beige/30">
                  <th className="text-left py-4 px-6 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Order</th>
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
                    <td className="py-4 px-6 text-luxury-black font-medium">
                      {order.order_number}
                      {order.shipping_address?.delivery_method === "pickup" && (
                        <span className="ml-2 align-middle text-[10px] font-bold tracking-[0.1em] bg-luxury-gold text-luxury-black px-1.5 py-0.5">PICKUP</span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-luxury-taupe">{new Date(order.created_at).toLocaleDateString()}</td>
                    <td className="py-4 px-6 text-luxury-taupe">
                      {(order.items || []).map((item, idx) => (
                        <div key={idx} className="whitespace-nowrap text-xs py-0.5">
                          {item.quantity}× {item.name}{item.color ? <span className="text-luxury-gold font-medium"> ({item.color})</span> : null}
                        </div>
                      ))}
                    </td>
                    <td className="py-4 px-6 text-right text-luxury-black font-medium">₹{order.total?.toLocaleString("en-IN")}</td>
                    <td className="py-4 px-6">
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusUpdate(order.id, e.target.value)}
                        className={`text-xs px-2 py-1 border-0 outline-none cursor-pointer ${statusColors[order.status] || "bg-gray-100"}`}
                      >
                        {["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"].map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`text-xs ${order.payment_status === "paid" ? "text-green-700" : "text-amber-700"}`}>
                        {order.payment_status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
