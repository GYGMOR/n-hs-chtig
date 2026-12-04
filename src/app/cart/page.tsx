"use client";

import { motion } from "framer-motion";
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag, ShieldCheck, Info, Truck } from "lucide-react";
import Link from "next/link";
import { refreshCart, useCartStore } from "@/store/useCartStore";
import { useEffect, useState } from "react";
import { useHydrated } from "@/lib/use-hydrated";
import { useSiteSettings } from "@/components/SiteSettingsProvider";
import { shippingFor } from "@/lib/settings-defaults";

export default function CartPage() {
  const settings = useSiteSettings();
  const { items, updateQuantity, removeItem, subtotal } = useCartStore();
  const mounted = useHydrated();
  const [notices, setNotices] = useState<string[]>([]);

  useEffect(() => {
    refreshCart().then(setNotices);
  }, []);

  if (!mounted) {
    return <div className="pt-32 pb-24 px-6 min-h-screen" />;
  }

  const sub = subtotal();
  const shipping = shippingFor(settings, sub);
  const total = sub + shipping;
  const freeFrom = Number.parseFloat(settings.freeShippingFrom);
  const missingForFree = Number.isFinite(freeFrom) && freeFrom > 0 && sub < freeFrom ? freeFrom - sub : 0;

  return (
    <div className="pt-28 sm:pt-32 pb-24 px-4 sm:px-6 min-h-screen">
      <div className="container mx-auto max-w-7xl">
        <h1 className="text-4xl md:text-6xl font-serif font-bold mb-10 md:mb-12 text-foreground tracking-tight">Dein Warenkorb</h1>

        {notices.length > 0 && (
          <div className="mb-8 p-4 sm:p-5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-sm space-y-1">
            {notices.map((n) => (
              <p key={n} className="flex items-start gap-2">
                <Info className="w-4 h-4 mt-0.5 shrink-0" /> {n}
              </p>
            ))}
          </div>
        )}

        {items.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 lg:gap-12">
            {/* Artikel */}
            <div className="lg:col-span-2 space-y-5">
              {items.map((item) => {
                const atMax = typeof item.stock === "number" && item.quantity >= item.stock;
                return (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass border-black/[0.03] p-4 sm:p-6 rounded-3xl flex gap-4 sm:gap-6 items-center shadow-sm"
                  >
                    <Link href={`/shop/${item.id}`} className="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl overflow-hidden shrink-0 bg-surface-light">
                      {item.image ? <img src={item.image} alt={item.name} className="w-full h-full object-cover" /> : null}
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link href={`/shop/${item.id}`} className="text-lg sm:text-xl font-bold mb-1 text-foreground hover:text-accent-rose transition-colors block truncate">
                        {item.name}
                      </Link>
                      <p className="text-foreground/40 text-sm mb-3">CHF {item.price.toFixed(2)} / Stück</p>
                      <div className="flex items-center gap-3 flex-wrap">
                        <div className="flex items-center gap-3 bg-surface-light rounded-xl border border-black/[0.05] px-3 py-1">
                          <button
                            onClick={() => updateQuantity(item.id, -1)}
                            disabled={item.quantity <= 1}
                            aria-label="Menge verringern"
                            className="p-1 text-foreground/50 hover:text-accent-rose transition-colors disabled:opacity-30"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="font-bold min-w-[20px] text-center text-foreground">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, 1)}
                            disabled={atMax}
                            aria-label="Menge erhöhen"
                            className="p-1 text-foreground/50 hover:text-accent-rose transition-colors disabled:opacity-30"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                        <button
                          onClick={() => removeItem(item.id)}
                          aria-label={`${item.name} entfernen`}
                          className="text-red-500/60 hover:text-red-500 transition-colors p-2"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                        {atMax && <span className="text-xs text-amber-600">Maximal verfügbar</span>}
                      </div>
                    </div>
                    <p className="text-lg sm:text-xl font-bold text-foreground shrink-0">CHF {(item.price * item.quantity).toFixed(2)}</p>
                  </motion.div>
                );
              })}

              <Link href="/shop" className="inline-flex items-center gap-2 text-foreground/50 hover:text-foreground transition-colors font-medium pt-2">
                <ArrowRight className="w-4 h-4 rotate-180" /> Weiter einkaufen
              </Link>
            </div>

            {/* Zusammenfassung */}
            <div className="lg:col-span-1">
              <div className="glass border-black/[0.05] p-6 sm:p-8 rounded-[32px] lg:sticky lg:top-32 shadow-xl shadow-black/5 bg-white/80 backdrop-blur-3xl">
                <h2 className="text-2xl font-serif font-bold mb-6 text-foreground">Zusammenfassung</h2>
                <div className="space-y-4 mb-8">
                  <div className="flex justify-between text-foreground/60">
                    <span>Zwischensumme</span>
                    <span>CHF {sub.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-foreground/60">
                    <span>Versand</span>
                    <span>{shipping === 0 ? "Gratis" : `CHF ${shipping.toFixed(2)}`}</span>
                  </div>
                  {missingForFree > 0 && (
                    <p className="text-xs text-accent-rose bg-accent-rose/5 rounded-xl px-3 py-2">
                      Noch CHF {missingForFree.toFixed(2)} bis zum Gratisversand
                    </p>
                  )}
                  <div className="h-px bg-black/[0.05] my-4" />
                  <div className="flex justify-between text-2xl font-bold text-foreground">
                    <span>Gesamt</span>
                    <span>CHF {total.toFixed(2)}</span>
                  </div>
                  <p className="text-xs text-foreground/40">Alle Preise in CHF.</p>
                </div>

                <Link
                  href="/checkout"
                  className="w-full h-16 bg-foreground text-background font-bold rounded-2xl flex items-center justify-center gap-3 hover:bg-accent-rose hover:text-white transition-all duration-300 mb-6 group"
                >
                  Zur Kasse <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>

                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-foreground/50 text-xs">
                    <ShieldCheck className="w-4 h-4 text-accent-rose" />
                    <span>Sicherer Checkout & verschlüsselte Zahlung</span>
                  </div>
                  <div className="flex items-center gap-3 text-foreground/50 text-xs">
                    <Truck className="w-4 h-4 text-accent-rose" />
                    <span>Voraussichtliche Lieferung: {settings.deliveryTime}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="py-20 text-center">
            <div className="w-24 h-24 bg-surface-light rounded-full flex items-center justify-center mx-auto mb-8 border border-black/[0.05]">
              <ShoppingBag className="w-10 h-10 text-foreground/20" />
            </div>
            <h2 className="text-3xl font-serif font-bold mb-4 text-foreground">Dein Warenkorb ist leer</h2>
            <p className="text-foreground/50 mb-12 max-w-sm mx-auto">Es scheint, als hättest du noch keine handgefertigten Schätze ausgewählt.</p>
            <Link href="/shop" className="px-12 py-4 bg-foreground text-background font-bold rounded-2xl hover:bg-accent-rose hover:text-white transition-all duration-300 inline-block">
              Shop entdecken
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
