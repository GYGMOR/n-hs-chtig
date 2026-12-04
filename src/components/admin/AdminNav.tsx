"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  LogOut,
  Scissors,
  Tag,
  Image as ImageIcon,
  Settings,
  ExternalLink,
  Menu,
  X,
} from "lucide-react";

const navItems = [
  { href: "/admin", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/admin/products", icon: Package, label: "Produkte" },
  { href: "/admin/orders", icon: ShoppingBag, label: "Bestellungen" },
  { href: "/admin/categories", icon: Tag, label: "Kategorien" },
  { href: "/admin/images", icon: ImageIcon, label: "Bilder (CMS)" },
  { href: "/admin/settings", icon: Settings, label: "Einstellungen" },
];

export default function AdminNav() {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const brand = (
    <div className="flex items-center gap-3">
      <div className="w-9 h-9 bg-gray-900 rounded-xl flex items-center justify-center">
        <Scissors className="w-4 h-4 text-white" />
      </div>
      <div>
        <p className="font-bold text-sm text-gray-900">Nähsüchtig</p>
        <p className="text-xs text-gray-400">Admin-Center</p>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Kopfzeile */}
      <header className="lg:hidden fixed top-0 inset-x-0 z-40 h-16 bg-white border-b border-gray-100 flex items-center justify-between px-4">
        {brand}
        <button onClick={() => setOpen(true)} aria-label="Menü öffnen" className="p-2 rounded-xl text-gray-600 hover:bg-gray-100">
          <Menu className="w-6 h-6" />
        </button>
      </header>

      {/* Hintergrund bei offenem Menü (mobil) */}
      {open && <div className="lg:hidden fixed inset-0 z-40 bg-black/30" onClick={() => setOpen(false)} />}

      <aside
        className={`w-64 bg-white border-r border-gray-100 fixed inset-y-0 left-0 z-50 flex flex-col transition-transform duration-300 lg:translate-x-0 ${
          open ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        }`}
      >
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          {brand}
          <button onClick={() => setOpen(false)} aria-label="Menü schliessen" className="lg:hidden p-1.5 rounded-lg text-gray-400 hover:bg-gray-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  active ? "bg-gray-900 text-white" : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-gray-100 space-y-1">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-gray-500 hover:bg-gray-50 hover:text-gray-900 transition-all"
          >
            <ExternalLink className="w-4 h-4" />
            Webseite ansehen
          </a>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-gray-500 hover:bg-red-50 hover:text-red-600 transition-all w-full"
          >
            <LogOut className="w-4 h-4" />
            Abmelden
          </button>
        </div>
      </aside>
    </>
  );
}
