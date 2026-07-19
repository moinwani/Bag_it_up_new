"use client";

import { useEffect, useState } from "react";
import { Search, Shield, ShieldOff } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

interface Customer {
  id: string; name: string; email: string; created_at: string; role: string;
}

export default function AdminCustomersPage() {
  const { session } = useAuth();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!session) return;
    fetch("/api/admin/customers", {
      headers: { Authorization: `Bearer ${session.access_token}` },
    })
      .then((r) => r.json())
      .then((data) => { setCustomers(data.customers || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [session]);

  const toggleRole = async (userId: string, currentRole: string) => {
    if (!session) return;
    const newRole = currentRole === "admin" ? "user" : "admin";
    try {
      await fetch("/api/admin/customers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ userId, role: newRole }),
      });
      setCustomers(customers.map((c) => (c.id === userId ? { ...c, role: newRole } : c)));
    } catch {}
  };

  const filtered = customers.filter(
    (c) => c.name?.toLowerCase().includes(search.toLowerCase()) || c.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div className="relative max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-luxury-taupe" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search customers..." className="w-full pl-10 pr-4 py-2.5 bg-white border border-luxury-sand text-sm outline-none focus:border-luxury-gold" />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-luxury-gold border-t-transparent rounded-full animate-spin" /></div>
      ) : filtered.length === 0 ? (
        <div className="bg-white p-12 text-center text-luxury-taupe">No customers yet. Users who sign up will appear here.</div>
      ) : (
        <div className="bg-white luxury-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-luxury-sand bg-luxury-beige/30">
                  <th className="text-left py-4 px-6 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Customer</th>
                  <th className="text-left py-4 px-6 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Email</th>
                  <th className="text-left py-4 px-6 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Role</th>
                  <th className="text-left py-4 px-6 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Joined</th>
                  <th className="text-right py-4 px-6 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => (
                  <tr key={c.id} className="border-b border-luxury-sand hover:bg-luxury-beige/20 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-luxury-gold/20 rounded-full flex items-center justify-center text-luxury-gold text-xs font-medium">{c.name?.charAt(0)?.toUpperCase()}</div>
                        <span className="font-medium text-luxury-black">{c.name}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-luxury-taupe">{c.email}</td>
                    <td className="py-4 px-6">
                      <span className={`text-xs px-2 py-1 ${c.role === "admin" ? "bg-luxury-gold/20 text-luxury-gold" : "bg-gray-100 text-gray-600"}`}>{c.role}</span>
                    </td>
                    <td className="py-4 px-6 text-luxury-taupe">{new Date(c.created_at).toLocaleDateString()}</td>
                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => toggleRole(c.id, c.role)}
                        className={`p-1.5 transition-colors ${c.role === "admin" ? "text-red-500 hover:bg-red-50" : "text-luxury-gold hover:bg-luxury-gold/10"}`}
                        title={c.role === "admin" ? "Revoke admin" : "Make admin"}
                      >
                        {c.role === "admin" ? <ShieldOff size={15} /> : <Shield size={15} />}
                      </button>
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
