"use client";

import { Search } from "lucide-react";

const customers = [
  { id: "1", name: "Priya Sharma", email: "priya@example.com", orders: 12, spent: "₹1,89,000", joined: "2024-03-15", city: "Mumbai" },
  { id: "2", name: "Ananya Patel", email: "ananya@example.com", orders: 8, spent: "₹1,24,500", joined: "2024-04-02", city: "Delhi" },
  { id: "3", name: "Meera Kapoor", email: "meera@example.com", orders: 5, spent: "₹78,900", joined: "2024-05-20", city: "Bangalore" },
  { id: "4", name: "Kavita Reddy", email: "kavita@example.com", orders: 15, spent: "₹2,45,000", joined: "2024-01-10", city: "Hyderabad" },
  { id: "5", name: "Riya Singh", email: "riya@example.com", orders: 3, spent: "₹45,600", joined: "2024-06-05", city: "Chennai" },
];

export default function AdminCustomersPage() {
  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div className="relative max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-luxury-taupe" />
          <input type="text" placeholder="Search customers..." className="w-full pl-10 pr-4 py-2.5 bg-white border border-luxury-sand text-sm outline-none focus:border-luxury-gold" />
        </div>
      </div>

      <div className="bg-white luxury-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-luxury-sand bg-luxury-beige/30">
                <th className="text-left py-4 px-6 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Customer</th>
                <th className="text-left py-4 px-6 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Email</th>
                <th className="text-center py-4 px-6 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Orders</th>
                <th className="text-center py-4 px-6 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Total Spent</th>
                <th className="text-left py-4 px-6 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">City</th>
                <th className="text-left py-4 px-6 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Joined</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id} className="border-b border-luxury-sand hover:bg-luxury-beige/20 transition-colors">
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-luxury-gold/20 rounded-full flex items-center justify-center text-luxury-gold text-xs font-medium">
                        {c.name.charAt(0)}
                      </div>
                      <span className="font-medium text-luxury-black">{c.name}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-luxury-taupe">{c.email}</td>
                  <td className="py-4 px-6 text-center text-luxury-black">{c.orders}</td>
                  <td className="py-4 px-6 text-center text-luxury-black font-medium">{c.spent}</td>
                  <td className="py-4 px-6 text-luxury-taupe">{c.city}</td>
                  <td className="py-4 px-6 text-luxury-taupe">{c.joined}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
