"use client";

import { useState, useEffect } from "react";
import { useHydrated } from "@/lib/use-hydrated";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ShieldCheck, Truck, Loader2, Lock } from "lucide-react";
import Link from "next/link";
import { refreshCart, useCartStore } from "@/store/useCartStore";
import { useRouter } from "next/navigation";
import { useSiteSettings } from "@/components/SiteSettingsProvider";
import { shippingFor } from "@/lib/settings-defaults";

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
}

const inputClass =
  "w-full px-4 py-3 bg-surface-light border border-black/[0.06] rounded-xl focus:outline-none focus:border-accent-rose transition-colors text-foreground";
const labelClass = "block text-sm font-medium text-foreground/60 mb-2";

export default function CheckoutPage() {
  const settings = useSiteSettings();
  const { items, subtotal } = useCartStore();
  const router = useRouter();
  const mounted = useHydrated();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [loggedInEmail, setLoggedInEmail] = useState<string | null>(null);

  const [form, setForm] = useState<FormData>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
    country: "CH",
  });

  useEffect(() => {
    refreshCart();
    // Eingeloggten Kunden laden und Felder vorausfüllen
    fetch("/api/customer/me")
      .then((r) => r.json())
      .then((customer: { email: string; name: string } | null) => {
        if (!customer) return;
        setLoggedInEmail(customer.email);
        const nameParts = customer.name.trim().split(" ");
        setForm((prev) => ({
          ...prev,
          email: customer.email,
          firstName: prev.firstName || (nameParts[0] ?? ""),
          lastName: prev.lastName || nameParts.slice(1).join(" "),
        }));
      })
      .catch(() => {});
  }, []);

  // Leerer Warenkorb → zurück zum Warenkorb
  useEffect(() => {
    if (mounted && items.length === 0 && !loading) router.replace("/cart");
  }, [mounted, items.length, loading, router]);

  if (!mounted || items.length === 0) {
    return <div className="pt-32 pb-24 px-6 min-h-screen" />;
  }

  const sub = subtotal();
  const shipping = shippingFor(settings, sub);
  const total = sub + shipping;

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Nur ID und Menge senden – Preise berechnet der Server
        body: JSON.stringify({ items: items.map((i) => ({ id: i.id, quantity: i.quantity })), form }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) throw new Error(data.error || "Fehler beim Checkout");

      window.location.href = data.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unbekannter Fehler");
      setLoading(false);
      refreshCart();
    }
  }

  return (
    <div className="pt-28 sm:pt-32 pb-24 px-4 sm:px-6 min-h-screen">
      <div className="container mx-auto max-w-6xl">
        <Link href="/cart" className="inline-flex items-center gap-2 text-foreground/50 hover:text-foreground transition-colors mb-10 group">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Zurück zum Warenkorb
        </Link>

        <h1 className="text-4xl md:text-6xl font-serif font-bold mb-10 md:mb-12 text-foreground tracking-tight">Kasse</h1>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 lg:gap-12">
            <div className="lg:col-span-2 space-y-8">
              {/* Kontaktdaten */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass border-black/[0.05] p-6 sm:p-8 rounded-3xl">
                <h2 className="text-xl font-bold mb-6 text-foreground">1. Kontaktdaten</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="firstName" className={labelClass}>Vorname *</label>
                    <input id="firstName" required name="firstName" autoComplete="given-name" value={form.firstName} onChange={handleChange} className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="lastName" className={labelClass}>Nachname *</label>
                    <input id="lastName" required name="lastName" autoComplete="family-name" value={form.lastName} onChange={handleChange} className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="email" className={labelClass}>E-Mail *</label>
                    <div className="relative">
                      <input
                        id="email"
                        required
                        type="email"
                        name="email"
                        autoComplete="email"
                        value={form.email}
                        onChange={handleChange}
                        readOnly={!!loggedInEmail}
                        className={`${inputClass} ${loggedInEmail ? "opacity-70 cursor-not-allowed pr-20" : ""}`}
                      />
                      {loggedInEmail && (
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-accent-rose font-bold uppercase tracking-widest">Konto</span>
                      )}
                    </div>
                  </div>
                  <div>
                    <label htmlFor="phone" className={labelClass}>Telefon (optional)</label>
                    <input id="phone" name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={handleChange} className={inputClass} />
                  </div>
                </div>
              </motion.div>

              {/* Lieferadresse */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass border-black/[0.05] p-6 sm:p-8 rounded-3xl">
                <h2 className="text-xl font-bold mb-6 text-foreground">2. Lieferadresse</h2>
                <div className="space-y-4">
                  <div>
                    <label htmlFor="address" className={labelClass}>Strasse & Hausnummer *</label>
                    <input id="address" required name="address" autoComplete="street-address" value={form.address} onChange={handleChange} className={inputClass} />
                  </div>
                  <div className="grid grid-cols-[1fr_2fr] gap-4">
                    <div>
                      <label htmlFor="postalCode" className={labelClass}>PLZ *</label>
                      <input id="postalCode" required name="postalCode" autoComplete="postal-code" inputMode="numeric" value={form.postalCode} onChange={handleChange} className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor="city" className={labelClass}>Ort *</label>
                      <input id="city" required name="city" autoComplete="address-level2" value={form.city} onChange={handleChange} className={inputClass} />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="country" className={labelClass}>Land *</label>
                    <select id="country" required name="country" autoComplete="country" value={form.country} onChange={handleChange} className={inputClass}>
                      <option value="CH">Schweiz</option>
                      <option value="LI">Liechtenstein</option>
                      <option value="DE">Deutschland</option>
                      <option value="AT">Österreich</option>
                    </select>
                  </div>
                </div>
              </motion.div>

              {error && (
                <p role="alert" className="text-red-600 bg-red-50 border border-red-200 rounded-2xl text-sm font-medium px-4 py-3">
                  {error}
                </p>
              )}
            </div>

            {/* Bestellübersicht */}
            <div className="lg:col-span-1">
              <div className="glass border-black/[0.05] p-6 sm:p-8 rounded-[32px] lg:sticky lg:top-32 shadow-xl shadow-black/5 bg-white/80 backdrop-blur-3xl">
                <h2 className="text-xl font-bold mb-6 text-foreground">Bestellübersicht</h2>

                <div className="space-y-3 mb-6">
                  {items.map((item) => (
                    <div key={item.id} className="flex justify-between gap-3 text-sm">
                      <span className="text-foreground/70">
                        {item.name}
                        <span className="text-foreground/40 ml-1">×{item.quantity}</span>
                      </span>
                      <span className="font-medium text-foreground shrink-0">CHF {(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-3 border-t border-black/[0.05] pt-4 mb-6">
                  <div className="flex justify-between text-foreground/60 text-sm">
                    <span>Zwischensumme</span>
                    <span>CHF {sub.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-foreground/60 text-sm">
                    <span>Versand</span>
                    <span>{shipping === 0 ? "Gratis" : `CHF ${shipping.toFixed(2)}`}</span>
                  </div>
                  <div className="h-px bg-black/[0.05]" />
                  <div className="flex justify-between text-xl font-bold text-foreground">
                    <span>Gesamt</span>
                    <span>CHF {total.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-14 bg-foreground text-background font-bold rounded-2xl flex items-center justify-center gap-3 hover:bg-accent-rose hover:text-white transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed group"
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <Lock className="w-4 h-4" /> Weiter zur Zahlung
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
                <p className="text-[11px] text-foreground/40 mt-3 leading-relaxed">
                  Mit der Bestellung akzeptierst du unsere{" "}
                  <Link href="/agb" className="underline hover:text-accent-rose" target="_blank">AGB</Link> und die{" "}
                  <Link href="/datenschutz" className="underline hover:text-accent-rose" target="_blank">Datenschutzerklärung</Link>.
                </p>

                <div className="mt-6 space-y-3">
                  <div className="flex items-center gap-3 text-foreground/50 text-xs">
                    <ShieldCheck className="w-4 h-4 text-accent-rose shrink-0" />
                    <span>Sichere, verschlüsselte Zahlung über Stripe</span>
                  </div>
                  <div className="flex items-center gap-3 text-foreground/50 text-xs">
                    <Truck className="w-4 h-4 text-accent-rose shrink-0" />
                    <span>Lieferung in {settings.deliveryTime}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
