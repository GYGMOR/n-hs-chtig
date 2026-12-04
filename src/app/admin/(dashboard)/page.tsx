import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { Package, ShoppingBag, TrendingUp, Truck, Plus, AlertTriangle, ArrowRight, Settings, Image as ImageIcon } from "lucide-react";

export const dynamic = "force-dynamic";

const statusLabels: Record<string, string> = {
  PENDING: "Ausstehend",
  PAID: "Bezahlt – versenden",
  SHIPPED: "Versendet",
  DELIVERED: "Geliefert",
  CANCELLED: "Storniert",
};

const statusColors: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800",
  PAID: "bg-green-100 text-green-800",
  SHIPPED: "bg-blue-100 text-blue-800",
  DELIVERED: "bg-gray-100 text-gray-800",
  CANCELLED: "bg-red-100 text-red-800",
};

export default async function AdminDashboard() {
  const [productCount, toShipCount, orders, revenue, lowStock, settings] = await Promise.all([
    prisma.product.count({ where: { active: true } }),
    prisma.order.count({ where: { status: "PAID" } }),
    prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 6 }),
    // Umsatz = alle bezahlten Bestellungen (auch versendete und gelieferte)
    prisma.order.aggregate({ where: { status: { in: ["PAID", "SHIPPED", "DELIVERED"] } }, _sum: { total: true } }),
    prisma.product.findMany({ where: { active: true, stock: { lte: 3 } }, orderBy: { stock: "asc" }, take: 6 }),
    getSettings(),
  ]);

  const stats = [
    { label: "Zu versenden", value: toShipCount, icon: Truck, color: "bg-amber-50 text-amber-600", href: "/admin/orders?status=PAID" },
    { label: "Aktive Produkte", value: productCount, icon: Package, color: "bg-blue-50 text-blue-600", href: "/admin/products" },
    { label: "Umsatz total (CHF)", value: (revenue._sum.total ?? 0).toFixed(2), icon: TrendingUp, color: "bg-rose-50 text-rose-600", href: "/admin/orders" },
  ];

  const hints: { text: string; href: string }[] = [];
  if (!settings.street || !settings.city) hints.push({ text: "Die Firmenadresse ist noch nicht eingetragen (erscheint im Footer, Impressum und auf Kaufbelegen).", href: "/admin/settings" });
  if (!settings.phone) hints.push({ text: "Es ist keine Telefonnummer hinterlegt – sie wird auf der Webseite ausgeblendet.", href: "/admin/settings" });
  if (!settings.uid) hints.push({ text: "Im Impressum fehlt die UID-/Firmennummer (falls vorhanden).", href: "/admin/settings" });

  return (
    <div className="max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">Willkommen im Admin-Center von {settings.brandName}.</p>
        </div>
        <Link href="/admin/products/new" className="flex items-center gap-2 px-4 py-2.5 bg-gray-900 text-white rounded-xl text-sm font-medium hover:bg-rose-600 transition-colors">
          <Plus className="w-4 h-4" /> Neues Produkt
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mb-8">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href} className="bg-white rounded-2xl p-6 border border-gray-100 hover:border-gray-300 transition-colors">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${stat.color}`}>
              <stat.icon className="w-5 h-5" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-sm text-gray-500 mt-1">{stat.label}</p>
          </Link>
        ))}
      </div>

      {hints.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 mb-8">
          <p className="flex items-center gap-2 font-semibold text-amber-900 text-sm mb-3">
            <AlertTriangle className="w-4 h-4" /> Noch zu erledigen
          </p>
          <ul className="space-y-2">
            {hints.map((h) => (
              <li key={h.text} className="text-sm text-amber-900/80 flex flex-wrap items-center gap-x-3 gap-y-1">
                <span>• {h.text}</span>
                <Link href={h.href} className="font-semibold underline hover:text-amber-950">Jetzt eintragen</Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900 flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-gray-400" /> Letzte Bestellungen
            </h2>
            <Link href="/admin/orders" className="text-xs font-medium text-gray-500 hover:text-gray-900 flex items-center gap-1">
              Alle anzeigen <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-50">
                  <th className="text-left px-5 py-3 text-gray-400 font-medium">Kunde</th>
                  <th className="text-left px-5 py-3 text-gray-400 font-medium">Datum</th>
                  <th className="text-left px-5 py-3 text-gray-400 font-medium">Total</th>
                  <th className="text-left px-5 py-3 text-gray-400 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-10 text-center text-gray-400">Noch keine Bestellungen</td>
                  </tr>
                ) : (
                  orders.map((order) => (
                    <tr key={order.id} className="border-b border-gray-50 last:border-0">
                      <td className="px-5 py-3.5 font-medium text-gray-900 whitespace-nowrap">{order.customerName}</td>
                      <td className="px-5 py-3.5 text-gray-500 whitespace-nowrap">{new Date(order.createdAt).toLocaleDateString("de-CH")}</td>
                      <td className="px-5 py-3.5 font-medium whitespace-nowrap">CHF {order.total.toFixed(2)}</td>
                      <td className="px-5 py-3.5">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap ${statusColors[order.status]}`}>{statusLabels[order.status]}</span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-gray-400" /> Lagerbestand knapp
            </h2>
            {lowStock.length === 0 ? (
              <p className="text-sm text-gray-400">Alle aktiven Produkte sind genügend an Lager.</p>
            ) : (
              <ul className="space-y-2.5">
                {lowStock.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-3 text-sm">
                    <Link href={`/admin/products/${p.id}/edit`} className="text-gray-700 hover:text-gray-950 truncate">{p.name}</Link>
                    <span className={`shrink-0 px-2 py-0.5 rounded-full text-xs font-semibold ${p.stock === 0 ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-800"}`}>
                      {p.stock === 0 ? "ausverkauft" : `${p.stock} Stk.`}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <h2 className="font-semibold text-gray-900 mb-4">Schnellzugriff</h2>
            <div className="grid grid-cols-1 gap-2">
              {[
                { href: "/admin/products/new", label: "Produkt erstellen", icon: Plus },
                { href: "/admin/images", label: "Bilder der Webseite ändern", icon: ImageIcon },
                { href: "/admin/settings", label: "Adresse & Kontakt ändern", icon: Settings },
              ].map((a) => (
                <Link key={a.href} href={a.href} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors">
                  <a.icon className="w-4 h-4 text-gray-400" /> {a.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
