"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, Package, ShoppingBag, Users, Settings,
  TrendingUp, ChevronLeft, Menu, Tag, Image, LogOut
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";

const sidebarLinks = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/admin" },
  { icon: Package, label: "Products", href: "/admin/products" },
  { icon: ShoppingBag, label: "Orders", href: "/admin/orders" },
  { icon: Tag, label: "Categories", href: "/admin/categories" },
  { icon: Image, label: "Banners", href: "/admin/banners" },
  { icon: Users, label: "Customers", href: "/admin/customers" },
  { icon: TrendingUp, label: "Analytics", href: "/admin/analytics" },
  { icon: Settings, label: "Settings", href: "/admin/settings" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, signOut } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth/login");
    } else if (!loading && user && user.user_metadata?.role !== "admin") {
      router.push("/");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-luxury-cream">
        <div className="w-8 h-8 border-2 border-luxury-gold border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-luxury-cream flex">
      <aside className={`fixed left-0 top-0 h-full bg-luxury-black text-white z-50 transition-all duration-300 ${
        sidebarOpen ? "w-64" : "w-20"
      }`}>
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          {sidebarOpen && (
            <Link href="/admin" className="font-serif text-lg tracking-[0.1em]">
              BAG <span className="font-light text-luxury-gold">ADMIN</span>
            </Link>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 hover:bg-white/10 rounded transition-colors"
          >
            {sidebarOpen ? <ChevronLeft size={18} /> : <Menu size={18} />}
          </button>
        </div>

        <nav className="p-4 space-y-1">
          {sidebarLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded text-sm transition-colors ${
                  isActive
                    ? "bg-luxury-gold/20 text-luxury-gold"
                    : "text-white/50 hover:text-white hover:bg-white/5"
                }`}
              >
                <link.icon size={18} />
                {sidebarOpen && <span>{link.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-white/10 space-y-2">
          <Link href="/" className="flex items-center gap-3 px-3 py-2.5 text-sm text-white/50 hover:text-white transition-colors">
            <LogOut size={18} />
            {sidebarOpen && <span>View Store</span>}
          </Link>
          <button
            onClick={() => signOut()}
            className="flex items-center gap-3 px-3 py-2.5 text-sm text-white/50 hover:text-red-400 transition-colors w-full"
          >
            <Settings size={18} />
            {sidebarOpen && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? "ml-64" : "ml-20"}`}>
        <header className="bg-white border-b border-luxury-sand px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-medium text-luxury-black">
              {sidebarLinks.find((l) => l.href === pathname)?.label || "Dashboard"}
            </h1>
          </div>
          <div className="flex items-center gap-4">
            {user && (
              <div className="flex items-center gap-3">
                <span className="text-sm text-luxury-taupe">{user.email}</span>
                <span className="w-8 h-8 bg-luxury-gold rounded-full flex items-center justify-center text-white text-xs font-medium">
                  {user.email?.charAt(0).toUpperCase()}
                </span>
              </div>
            )}
          </div>
        </header>
        <div className="p-8">{children}</div>
      </div>
    </div>
  );
}
