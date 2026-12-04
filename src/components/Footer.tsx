"use client";

import { useState } from "react";
import Link from "next/link";
import { Facebook, Instagram, ArrowRight, Heart, Check, Mail, Phone, MapPin } from "lucide-react";
import { useSiteSettings } from "@/components/SiteSettingsProvider";
import { addressLines, phoneHref } from "@/lib/settings-defaults";

const shopLinks = [
  { label: "Alle Produkte", href: "/shop" },
  { label: "Warenkorb", href: "/cart" },
  { label: "Mein Konto", href: "/portal" },
];

const ateliersLinks = [
  { label: "Über uns", href: "/about" },
  { label: "Handwerk", href: "/craft" },
  { label: "Kontakt", href: "/contact" },
];

export default function Footer() {
  const settings = useSiteSettings();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  async function handleNewsletter(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    try {
      const res = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      setStatus(res.ok ? "success" : "error");
    } catch {
      setStatus("error");
    }
  }

  const address = addressLines(settings);
  const socials = [
    { Icon: Instagram, href: settings.instagramUrl, label: "Instagram" },
    { Icon: Facebook, href: settings.facebookUrl, label: "Facebook" },
  ].filter((s) => s.href);

  return (
    <footer className="bg-footer-bg border-t border-accent-rose/10 pt-20 md:pt-24 pb-12 md:pb-16 px-4 sm:px-6 relative overflow-hidden">
      <div className="absolute inset-0 fabric-pattern opacity-[0.06] pointer-events-none" />
      <div className="absolute top-0 left-0 w-full h-[2px] stitch-border opacity-10" />

      <div className="container mx-auto max-w-7xl relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-20 mb-16 md:mb-20">
          {/* Marke & Kontakt */}
          <div className="lg:col-span-4 space-y-8">
            <Link href="/" className="inline-flex items-center gap-4 group">
              <div className="w-14 h-14 rounded-2xl bg-foreground flex items-center justify-center text-background font-bold text-2xl shadow-2xl group-hover:scale-105 transition-transform duration-500">
                N
              </div>
              <div className="flex flex-col">
                <span className="font-serif font-bold text-2xl tracking-tight text-foreground leading-none">
                  {settings.brandName}
                </span>
                <span className="text-[10px] uppercase tracking-[0.4em] text-accent-rose font-bold mt-1">Artisan Atelier</span>
              </div>
            </Link>
            <p className="text-foreground/60 text-base md:text-lg leading-relaxed font-light">
              Wir erschaffen handgefertigte Unikate, die Tradition und zeitlose Eleganz vereinen. Jedes Stück ist ein Bekenntnis zu Qualität und Beständigkeit.
            </p>
            <div className="space-y-3">
              <p className="text-[10px] uppercase tracking-[0.3em] text-accent-rose font-bold">Atelier & Kontakt</p>
              <ul className="space-y-2.5 text-sm text-foreground/60">
                {address.length > 0 && (
                  <li className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 mt-0.5 text-accent-rose/70 shrink-0" />
                    <span>
                      {address.map((line, i) => (
                        <span key={i} className="block">{line}</span>
                      ))}
                    </span>
                  </li>
                )}
                {settings.contactEmail && (
                  <li className="flex items-center gap-3">
                    <Mail className="w-4 h-4 text-accent-rose/70 shrink-0" />
                    <a href={`mailto:${settings.contactEmail}`} className="hover:text-accent-rose transition-colors font-medium break-all">
                      {settings.contactEmail}
                    </a>
                  </li>
                )}
                {settings.phone && (
                  <li className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-accent-rose/70 shrink-0" />
                    <a href={phoneHref(settings.phone)} className="hover:text-accent-rose transition-colors font-medium">
                      {settings.phone}
                    </a>
                  </li>
                )}
              </ul>
            </div>
            {socials.length > 0 && (
              <div className="flex items-center gap-4">
                {socials.map(({ Icon, href, label }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="w-12 h-12 rounded-full glass-premium flex items-center justify-center text-foreground/50 hover:text-accent-rose hover:scale-110 transition-all duration-500 shadow-sm"
                  >
                    <Icon className="w-5 h-5" />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Navigation */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-10">
            <div className="space-y-6">
              <h4 className="font-serif font-bold text-lg text-foreground uppercase tracking-widest">Shop</h4>
              <ul className="space-y-4">
                {shopLinks.map((item) => (
                  <li key={item.label}>
                    <Link href={item.href} className="text-foreground/50 text-sm hover:text-accent-rose hover:translate-x-2 transition-all duration-300 inline-block font-medium">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-6">
              <h4 className="font-serif font-bold text-lg text-foreground uppercase tracking-widest">Atelier</h4>
              <ul className="space-y-4">
                {ateliersLinks.map((item) => (
                  <li key={item.label}>
                    <Link href={item.href} className="text-foreground/50 text-sm hover:text-accent-rose hover:translate-x-2 transition-all duration-300 inline-block font-medium">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-3 space-y-10">
            <div className="space-y-5">
              <h4 className="font-serif font-bold text-lg text-foreground uppercase tracking-widest">Newsletter</h4>
              <p className="text-foreground/50 text-sm font-light">Erhalten Sie Einblicke in neue Kollektionen und den Entstehungsprozess.</p>
              {status === "success" ? (
                <div className="flex items-center gap-3 py-5 px-6 bg-green-50 border border-green-200 rounded-2xl text-green-700 text-sm font-medium">
                  <Check className="w-5 h-5 text-green-500 shrink-0" />
                  Vielen Dank für Ihre Anmeldung!
                </div>
              ) : (
                <form onSubmit={handleNewsletter} className="relative group">
                  <label htmlFor="newsletter-email" className="sr-only">E-Mail für den Newsletter</label>
                  <input
                    id="newsletter-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Ihre E-Mail"
                    className="w-full bg-white border border-black/[0.05] rounded-2xl py-5 pl-6 pr-20 focus:outline-none focus:border-accent-rose transition-all duration-500 text-sm shadow-sm"
                  />
                  <button
                    type="submit"
                    aria-label="Newsletter abonnieren"
                    disabled={status === "loading"}
                    className="absolute right-3 top-3 bottom-3 w-12 bg-foreground text-background rounded-xl flex items-center justify-center hover:bg-accent-rose transition-all duration-500 shadow-lg disabled:opacity-60"
                  >
                    <ArrowRight className="w-5 h-5" />
                  </button>
                  {status === "error" && (
                    <p className="text-red-500 text-xs mt-2 px-2">Fehler – bitte erneut versuchen.</p>
                  )}
                </form>
              )}
            </div>

            <div className="p-6 rounded-[32px] glass-premium flex items-center gap-5 border-white/50">
              <div className="w-12 h-12 rounded-2xl bg-accent-rose/10 flex items-center justify-center text-accent-rose">
                <Heart className="w-6 h-6 fill-current" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] uppercase tracking-widest text-foreground/40 font-bold">Handgefertigt im</span>
                <span className="text-sm font-bold text-foreground">{settings.region ? `${settings.region}, ${settings.country}` : settings.country}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-10 border-t border-black/[0.05] flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-foreground/40 text-[11px] uppercase tracking-[0.25em] font-bold text-center">
            © {new Date().getFullYear()} {settings.companyName}. Alle Rechte vorbehalten.
          </p>
          <div className="flex flex-wrap justify-center items-center gap-x-8 gap-y-3">
            {[
              { label: "Impressum", href: "/impressum" },
              { label: "AGB", href: "/agb" },
              { label: "Datenschutz", href: "/datenschutz" },
            ].map((item) => (
              <Link key={item.href} href={item.href} className="text-foreground/40 text-[11px] uppercase tracking-[0.25em] font-bold hover:text-accent-rose transition-colors">
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="pt-8 text-center">
          <a
            href="https://hed-it.ch"
            target="_blank"
            rel="noopener noreferrer"
            className="text-foreground/30 hover:text-foreground/70 text-[10px] uppercase tracking-[0.35em] font-bold transition-colors"
          >
            Created & developed by hed-it.ch
          </a>
        </div>
      </div>
    </footer>
  );
}
