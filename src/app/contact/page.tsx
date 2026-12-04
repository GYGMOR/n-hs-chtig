"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Phone, MapPin, Send, CheckCircle, Clock, Loader2 } from "lucide-react";
import { useSiteSettings } from "@/components/SiteSettingsProvider";
import { addressLines, phoneHref } from "@/lib/settings-defaults";

export default function ContactPage() {
  const settings = useSiteSettings();
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setErrorMsg("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setStatus("success");
      } else {
        const data = await res.json().catch(() => ({}));
        setErrorMsg(data.error ?? "Fehler beim Senden");
        setStatus("error");
      }
    } catch {
      setErrorMsg("Keine Verbindung – bitte später erneut versuchen.");
      setStatus("error");
    }
  }

  const address = addressLines(settings);
  const contactItems = [
    settings.contactEmail && { icon: Mail, label: "E-Mail", val: settings.contactEmail, href: `mailto:${settings.contactEmail}` },
    settings.phone && { icon: Phone, label: "Telefon", val: settings.phone, href: phoneHref(settings.phone) },
    address.length > 0 && { icon: MapPin, label: "Atelier", val: address.join(", "), href: null },
    settings.openingHours && { icon: Clock, label: "Öffnungszeiten", val: settings.openingHours, href: null },
  ].filter(Boolean) as { icon: typeof Mail; label: string; val: string; href: string | null }[];

  const fieldClass =
    "w-full bg-black/[0.03] border-none rounded-2xl py-4 sm:py-5 px-6 sm:px-8 text-foreground placeholder:text-foreground/30 focus:ring-2 focus:ring-accent-rose/20 transition-all outline-none";

  return (
    <div className="flex flex-col pt-28 sm:pt-32">
      <section className="section-padding px-4 sm:px-6">
        <div className="container mx-auto max-w-7xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 lg:gap-24">
            {/* Kontaktangaben */}
            <div className="space-y-12">
              <div>
                <motion.span
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-xs font-bold uppercase tracking-[0.4em] text-accent-rose mb-6 block"
                >
                  Kontakt
                </motion.span>
                <h1 className="text-5xl sm:text-7xl lg:text-8xl xl:text-9xl font-serif font-bold text-foreground leading-[0.85] tracking-tighter mb-8">
                  Lass uns <br /> <span className="italic font-light text-foreground/40">reden.</span>
                </h1>
                <p className="text-lg sm:text-xl text-foreground/50 leading-relaxed font-light max-w-md">
                  Haben Sie Fragen zu unseren Produkten oder wünschen Sie eine individuelle Beratung? Wir sind für Sie da.
                </p>
              </div>

              <div className="space-y-8">
                {contactItems.map((item) => (
                  <div key={item.label} className="flex items-center gap-5 sm:gap-8 group">
                    <div className="w-14 h-14 sm:w-16 sm:h-16 shrink-0 rounded-2xl bg-surface-light text-accent-rose flex items-center justify-center group-hover:bg-accent-rose group-hover:text-white transition-all duration-500 shadow-sm">
                      <item.icon className="w-6 h-6" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-[0.3em] text-foreground/40 font-bold mb-1">{item.label}</p>
                      {item.href ? (
                        <a href={item.href} className="text-lg sm:text-xl font-serif font-bold text-foreground hover:text-accent-rose transition-colors break-all">
                          {item.val}
                        </a>
                      ) : (
                        <p className="text-lg sm:text-xl font-serif font-bold text-foreground">{item.val}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Kontaktformular */}
            <div className="relative">
              <div className="absolute inset-0 bg-accent-blue/10 rounded-[64px] blur-[100px] -z-10" />
              <div className="glass-premium p-6 sm:p-10 md:p-14 rounded-[32px] sm:rounded-[48px] md:rounded-[64px] shadow-2xl relative">
                {status === "success" ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center justify-center py-16 text-center gap-6"
                  >
                    <CheckCircle className="w-16 h-16 text-green-500" />
                    <h2 className="text-3xl font-serif font-bold text-foreground">Nachricht gesendet!</h2>
                    <p className="text-foreground/50 text-lg font-light max-w-sm">
                      Vielen Dank für Ihre Anfrage. Wir melden uns so schnell wie möglich bei Ihnen.
                    </p>
                    <button
                      onClick={() => {
                        setStatus("idle");
                        setForm({ name: "", email: "", message: "" });
                      }}
                      className="mt-4 px-8 py-4 bg-foreground text-background rounded-2xl font-semibold text-sm hover:bg-accent-rose transition-colors"
                    >
                      Neue Nachricht
                    </button>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-7">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
                      <div className="space-y-3">
                        <label htmlFor="c-name" className="text-[10px] uppercase tracking-[0.3em] text-foreground/50 font-bold px-2">Name</label>
                        <input id="c-name" type="text" name="name" required value={form.name} onChange={handleChange} className={fieldClass} placeholder="Ihr Name" />
                      </div>
                      <div className="space-y-3">
                        <label htmlFor="c-email" className="text-[10px] uppercase tracking-[0.3em] text-foreground/50 font-bold px-2">E-Mail</label>
                        <input id="c-email" type="email" name="email" required value={form.email} onChange={handleChange} className={fieldClass} placeholder="hallo@beispiel.ch" />
                      </div>
                    </div>
                    <div className="space-y-3">
                      <label htmlFor="c-msg" className="text-[10px] uppercase tracking-[0.3em] text-foreground/50 font-bold px-2">Nachricht</label>
                      <textarea
                        id="c-msg"
                        name="message"
                        required
                        rows={5}
                        maxLength={5000}
                        value={form.message}
                        onChange={handleChange}
                        className={fieldClass + " rounded-3xl resize-none"}
                        placeholder="Wie können wir Ihnen helfen?"
                      />
                    </div>

                    {status === "error" && <p className="text-red-500 text-sm px-2">{errorMsg}</p>}

                    <button
                      type="submit"
                      disabled={status === "loading"}
                      className="w-full group relative py-5 sm:py-6 bg-foreground text-background font-bold rounded-2xl overflow-hidden transition-all duration-700 hover:scale-[1.02] active:scale-95 shadow-2xl flex items-center justify-center gap-4 disabled:opacity-60"
                    >
                      <div className="absolute inset-0 bg-accent-rose translate-y-full group-hover:translate-y-0 transition-transform duration-700" />
                      <span className="relative z-10 flex items-center gap-3 text-lg">
                        {status === "loading" ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
                        Nachricht senden{" "}
                        {status !== "loading" && <Send className="w-5 h-5 group-hover:translate-x-2 group-hover:-translate-y-1 transition-transform duration-500" />}
                      </span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
