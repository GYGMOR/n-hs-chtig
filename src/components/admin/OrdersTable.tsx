"use client";

import { Fragment, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronUp, AlertCircle, CheckCircle, X, Search } from "lucide-react";

const STATUS_OPTIONS = ["PENDING", "PAID", "SHIPPED", "DELIVERED", "CANCELLED"] as const;
type OrderStatus = (typeof STATUS_OPTIONS)[number];

const statusLabels: Record<OrderStatus, string> = {
  PENDING: "Ausstehend",
  PAID: "Bezahlt",
  SHIPPED: "Versendet",
  DELIVERED: "Geliefert",
  CANCELLED: "Storniert",
};

const statusColors: Record<OrderStatus, string> = {
  PENDING: "bg-yellow-100 text-yellow-800",
  PAID: "bg-green-100 text-green-800",
  SHIPPED: "bg-blue-100 text-blue-800",
  DELIVERED: "bg-gray-100 text-gray-700",
  CANCELLED: "bg-red-100 text-red-800",
};

interface ShippingAddress {
  address?: string;
  city?: string;
  postalCode?: string;
  country?: string;
  phone?: string;
}

interface OrderItem {
  id: number;
  quantity: number;
  price: number;
  product: { name: string };
}

interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  status: OrderStatus;
  total: number;
  subtotal: number;
  shipping: number;
  shippingAddress: unknown;
  createdAt: Date;
  items: OrderItem[];
}

export default function OrdersTable({ orders: initial, initialStatus = "all" }: { orders: Order[]; initialStatus?: string }) {
  const router = useRouter();
  const [orders, setOrders] = useState(initial);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>(initialStatus);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: orders.length };
    for (const o of orders) c[o.status] = (c[o.status] ?? 0) + 1;
    return c;
  }, [orders]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter(
      (o) =>
        (filter === "all" || o.status === filter) &&
        (!q || o.customerName.toLowerCase().includes(q) || o.customerEmail.toLowerCase().includes(q) || o.id.toLowerCase().includes(q))
    );
  }, [orders, filter, query]);

  async function updateStatus(order: Order, status: OrderStatus) {
    if (status === order.status) return;
    if (status === "SHIPPED" && !confirm(`Bestellung als «Versendet» markieren?\n\n${order.customerName} erhält automatisch eine E-Mail, dass das Paket unterwegs ist.`)) return;
    if (status === "CANCELLED" && !confirm("Bestellung wirklich als «Storniert» markieren?\n\nHinweis: Eine allfällige Rückzahlung muss im Stripe-Dashboard ausgelöst werden.")) return;

    setBusy(order.id);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Status konnte nicht geändert werden");
      setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status } : o)));
      setMessage({
        type: "success",
        text:
          status === "SHIPPED"
            ? data.emailSent
              ? `Als versendet markiert – ${order.customerName} wurde per E-Mail informiert.`
              : "Als versendet markiert. Achtung: Die Versand-E-Mail konnte nicht gesendet werden (E-Mail-Einstellungen prüfen)."
            : `Status auf «${statusLabels[status]}» geändert.`,
      });
      router.refresh();
    } catch (err) {
      setMessage({ type: "error", text: err instanceof Error ? err.message : "Fehler" });
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-4">
      {/* Filter */}
      <div className="flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {(["all", ...STATUS_OPTIONS] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                filter === s ? "bg-gray-900 text-white" : "bg-white border border-gray-200 text-gray-600 hover:border-gray-400"
              }`}
            >
              {s === "all" ? "Alle" : statusLabels[s]} <span className="opacity-60">({counts[s] ?? 0})</span>
            </button>
          ))}
        </div>
        <div className="relative lg:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Name, E-Mail oder Nr. suchen …"
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gray-900"
          />
        </div>
      </div>

      {message && (
        <div className={`flex items-start gap-3 p-4 rounded-xl text-sm border ${message.type === "success" ? "bg-green-50 border-green-200 text-green-800" : "bg-red-50 border-red-200 text-red-700"}`}>
          {message.type === "success" ? <CheckCircle className="w-4 h-4 mt-0.5 shrink-0" /> : <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />}
          <p className="flex-1">{message.text}</p>
          <button onClick={() => setMessage(null)} aria-label="Meldung schliessen"><X className="w-4 h-4" /></button>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[720px]">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left px-5 py-3 text-gray-400 font-medium">Bestellung</th>
                <th className="text-left px-5 py-3 text-gray-400 font-medium">Kunde</th>
                <th className="text-left px-5 py-3 text-gray-400 font-medium">Datum</th>
                <th className="text-left px-5 py-3 text-gray-400 font-medium">Total</th>
                <th className="text-left px-5 py-3 text-gray-400 font-medium">Status</th>
                <th className="text-right px-5 py-3 text-gray-400 font-medium">Details</th>
              </tr>
            </thead>
            <tbody>
              {visible.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-gray-400">
                    {orders.length === 0 ? "Noch keine Bestellungen" : "Keine Bestellungen in dieser Ansicht"}
                  </td>
                </tr>
              )}
              {visible.map((order) => {
                const a = (order.shippingAddress ?? {}) as ShippingAddress;
                const isOpen = expanded === order.id;
                return (
                  <Fragment key={order.id}>
                    <tr className={`border-b border-gray-50 ${busy === order.id ? "opacity-50" : ""}`}>
                      <td className="px-5 py-4 font-mono text-xs text-gray-500">#{order.id.slice(0, 8).toUpperCase()}</td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-900">{order.customerName}</p>
                        <p className="text-xs text-gray-400">{order.customerEmail}</p>
                      </td>
                      <td className="px-5 py-4 text-gray-500 whitespace-nowrap">
                        {new Date(order.createdAt).toLocaleDateString("de-CH")}{" "}
                        <span className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleTimeString("de-CH", { hour: "2-digit", minute: "2-digit" })}</span>
                      </td>
                      <td className="px-5 py-4 font-medium whitespace-nowrap">CHF {order.total.toFixed(2)}</td>
                      <td className="px-5 py-4">
                        <select
                          value={order.status}
                          disabled={busy === order.id}
                          onChange={(e) => updateStatus(order, e.target.value as OrderStatus)}
                          aria-label="Status ändern"
                          className={`text-xs font-semibold px-2.5 py-1.5 rounded-xl border-0 cursor-pointer ${statusColors[order.status]}`}
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>{statusLabels[s]}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => setExpanded(isOpen ? null : order.id)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-gray-500 hover:text-gray-900"
                        >
                          {order.items.length} Artikel {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        </button>
                      </td>
                    </tr>

                    {isOpen && (
                      <tr className="bg-gray-50">
                        <td colSpan={6} className="px-5 py-5">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Artikel</p>
                              <ul className="space-y-1.5">
                                {order.items.map((item) => (
                                  <li key={item.id} className="flex justify-between text-sm text-gray-700">
                                    <span>{item.product.name} × {item.quantity}</span>
                                    <span className="font-medium">CHF {(item.price * item.quantity).toFixed(2)}</span>
                                  </li>
                                ))}
                                <li className="flex justify-between text-sm text-gray-500 pt-2 border-t border-gray-200 mt-2">
                                  <span>Versand</span>
                                  <span>CHF {order.shipping.toFixed(2)}</span>
                                </li>
                                <li className="flex justify-between text-sm font-bold text-gray-900 pt-1">
                                  <span>Total</span>
                                  <span>CHF {order.total.toFixed(2)}</span>
                                </li>
                              </ul>
                            </div>
                            <div>
                              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Lieferadresse</p>
                              <address className="not-italic text-sm text-gray-700 leading-relaxed">
                                <strong className="text-gray-900">{order.customerName}</strong>
                                <br />
                                {a.address}
                                <br />
                                {a.postalCode} {a.city}
                                <br />
                                {a.country}
                                {a.phone && (
                                  <>
                                    <br />
                                    Tel. {a.phone}
                                  </>
                                )}
                              </address>
                              <p className="text-sm mt-3">
                                <a href={`mailto:${order.customerEmail}`} className="underline text-gray-600 hover:text-gray-900">
                                  {order.customerEmail}
                                </a>
                              </p>
                              <p className="text-xs text-gray-400 mt-3 font-mono">Bestell-Nr. {order.id}</p>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
