"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save, CheckCircle, AlertCircle, RotateCcw, KeyRound, Building2, Truck, Type, Scale, Share2 } from "lucide-react";
import RichTextEditor from "./RichTextEditor";
import { DEFAULT_AGB_HTML, DEFAULT_DATENSCHUTZ_HTML, type SiteSettings, type SettingKey } from "@/lib/settings-defaults";

interface FieldDef {
  key: SettingKey;
  label: string;
  help?: string;
  placeholder?: string;
  type?: "text" | "email" | "url" | "tel" | "textarea" | "number";
  wide?: boolean;
}

const sections: { title: string; icon: React.ElementType; description: string; fields: FieldDef[] }[] = [
  {
    title: "Firma & Kontakt",
    icon: Building2,
    description: "Erscheint im Footer, auf der Kontaktseite, im Impressum, in E-Mails und auf dem PDF-Kaufbeleg.",
    fields: [
      { key: "brandName", label: "Markenname (Logo-Text)", placeholder: "Nähsüchtig" },
      { key: "companyName", label: "Firmenname", placeholder: "Made by Nähsüchtig" },
      { key: "ownerName", label: "Inhaberin", placeholder: "Vorname Nachname" },
      { key: "contactEmail", label: "Kontakt-E-Mail (öffentlich)", type: "email", placeholder: "info@…" },
      { key: "street", label: "Strasse & Nr.", placeholder: "z. B. Hauptstrasse 1" },
      { key: "phone", label: "Telefon", type: "tel", placeholder: "z. B. +41 79 123 45 67", help: "Leer lassen = Telefon wird nicht angezeigt." },
      { key: "postalCode", label: "PLZ", placeholder: "z. B. 5600" },
      { key: "city", label: "Ort", placeholder: "z. B. Lenzburg" },
      { key: "region", label: "Kanton / Region", placeholder: "Aargau" },
      { key: "country", label: "Land", placeholder: "Schweiz" },
      { key: "openingHours", label: "Öffnungszeiten / Besuche", wide: true, placeholder: "z. B. Besuche im Atelier nach Vereinbarung" },
    ],
  },
  {
    title: "Impressum",
    icon: Scale,
    description: "Firmenangaben für das Impressum. Leere Felder werden nicht angezeigt.",
    fields: [
      { key: "uid", label: "UID / Firmennummer", placeholder: "CHE-123.456.789" },
      { key: "vatNumber", label: "MWST-Nummer", placeholder: "CHE-123.456.789 MWST" },
      { key: "commercialRegister", label: "Handelsregister", placeholder: "z. B. Handelsregisteramt Aargau", wide: true },
    ],
  },
  {
    title: "Shop & Versand",
    icon: Truck,
    description: "Gilt sofort für Warenkorb, Kasse und Zahlung.",
    fields: [
      { key: "shippingCost", label: "Versandkosten (CHF)", type: "number", placeholder: "15" },
      { key: "freeShippingFrom", label: "Gratisversand ab (CHF)", type: "number", placeholder: "leer = nie gratis", help: "Leer lassen, wenn es keinen Gratisversand gibt." },
      { key: "deliveryTime", label: "Lieferzeit", placeholder: "2–4 Werktage", wide: true },
    ],
  },
  {
    title: "Social Media",
    icon: Share2,
    description: "Links zu euren Profilen. Leer = Symbol wird im Footer nicht angezeigt.",
    fields: [
      { key: "instagramUrl", label: "Instagram-Link", type: "url", placeholder: "https://instagram.com/…" },
      { key: "facebookUrl", label: "Facebook-Link", type: "url", placeholder: "https://facebook.com/…" },
    ],
  },
  {
    title: "Texte auf der Startseite",
    icon: Type,
    description: "Die wichtigsten Texte im obersten Bereich und im Abschnitt «Philosophie».",
    fields: [
      { key: "heroBadge", label: "Kleiner Hinweis über dem Titel", wide: true, placeholder: "Atelier im Aargau • Handgefertigt" },
      { key: "heroSubtitle", label: "Untertitel unter «Echte Werte neu erschaffen»", type: "textarea", wide: true },
      { key: "brandStoryText", label: "Text «Jeder Stich hat eine Seele»", type: "textarea", wide: true },
    ],
  },
];

const fieldClass =
  "w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-gray-900 focus:bg-white transition-colors text-gray-900 text-sm";

export default function SettingsForm({ initial, adminEmail }: { initial: SiteSettings; adminEmail: string | null }) {
  const router = useRouter();
  const [values, setValues] = useState<SiteSettings>(initial);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [dirty, setDirty] = useState(false);

  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwState, setPwState] = useState<{ loading: boolean; msg: string; error: boolean }>({ loading: false, msg: "", error: false });

  function set(key: SettingKey, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
    setDirty(true);
  }

  async function save() {
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Speichern fehlgeschlagen");
      setValues(data);
      setDirty(false);
      setMessage({ type: "success", text: "Gespeichert! Die Änderungen sind sofort auf der Webseite sichtbar." });
      router.refresh();
    } catch (err) {
      setMessage({ type: "error", text: err instanceof Error ? err.message : "Speichern fehlgeschlagen" });
    } finally {
      setSaving(false);
    }
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    if (pw.next !== pw.confirm) {
      setPwState({ loading: false, msg: "Die beiden neuen Passwörter stimmen nicht überein.", error: true });
      return;
    }
    setPwState({ loading: true, msg: "", error: false });
    const res = await fetch("/api/admin/account", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword: pw.current, newPassword: pw.next }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setPw({ current: "", next: "", confirm: "" });
      setPwState({ loading: false, msg: "Passwort geändert. Bitte beim nächsten Login das neue Passwort verwenden.", error: false });
    } else {
      setPwState({ loading: false, msg: data.error ?? "Ändern fehlgeschlagen", error: true });
    }
  }

  return (
    <div className="space-y-6 pb-24">
      {sections.map((section) => (
        <section key={section.title} className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-6">
          <div className="flex items-start gap-3 mb-5">
            <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center shrink-0">
              <section.icon className="w-4 h-4 text-gray-600" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">{section.title}</h2>
              <p className="text-xs text-gray-500 mt-0.5">{section.description}</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {section.fields.map((f) => (
              <div key={f.key} className={f.wide || f.type === "textarea" ? "sm:col-span-2" : ""}>
                <label htmlFor={`s-${f.key}`} className="block text-sm font-medium text-gray-700 mb-1.5">{f.label}</label>
                {f.type === "textarea" ? (
                  <textarea id={`s-${f.key}`} rows={3} value={values[f.key]} onChange={(e) => set(f.key, e.target.value)} placeholder={f.placeholder} className={fieldClass + " resize-y"} />
                ) : (
                  <input
                    id={`s-${f.key}`}
                    type={f.type === "number" ? "text" : f.type ?? "text"}
                    inputMode={f.type === "number" ? "decimal" : undefined}
                    value={values[f.key]}
                    onChange={(e) => set(f.key, e.target.value)}
                    placeholder={f.placeholder}
                    className={fieldClass}
                  />
                )}
                {f.help && <p className="text-xs text-gray-400 mt-1">{f.help}</p>}
              </div>
            ))}
          </div>
        </section>
      ))}

      {/* Rechtstexte */}
      <section className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-6 space-y-6">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center shrink-0">
            <Scale className="w-4 h-4 text-gray-600" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">Rechtstexte (AGB & Datenschutz)</h2>
            <p className="text-xs text-gray-500 mt-0.5">Bitte prüfen und bei Bedarf anpassen. Überschriften mit dem «H2»-Knopf formatieren.</p>
          </div>
        </div>
        {(
          [
            { key: "agbHtml", label: "AGB", def: DEFAULT_AGB_HTML },
            { key: "datenschutzHtml", label: "Datenschutzerklärung", def: DEFAULT_DATENSCHUTZ_HTML },
          ] as const
        ).map((t) => (
          <div key={t.key}>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-sm font-medium text-gray-700">{t.label}</label>
              <button
                type="button"
                onClick={() => {
                  if (confirm(`${t.label}: Standardtext wiederherstellen? Deine Änderungen an diesem Text gehen verloren.`)) set(t.key, t.def);
                }}
                className="text-xs text-gray-500 hover:text-gray-900 flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" /> Standardtext
              </button>
            </div>
            <RichTextEditor value={values[t.key]} onChange={(html) => set(t.key, html)} />
          </div>
        ))}
      </section>

      {/* Admin-Passwort */}
      <section className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-6">
        <div className="flex items-start gap-3 mb-5">
          <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center shrink-0">
            <KeyRound className="w-4 h-4 text-gray-600" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">Admin-Passwort ändern</h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Angemeldet als <strong>{adminEmail ?? "Admin"}</strong>. Das neue Passwort muss mindestens 10 Zeichen haben.
            </p>
          </div>
        </div>
        <form onSubmit={changePassword} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <label htmlFor="pw-cur" className="block text-sm font-medium text-gray-700 mb-1.5">Aktuelles Passwort</label>
            <input id="pw-cur" type="password" required autoComplete="current-password" value={pw.current} onChange={(e) => setPw((p) => ({ ...p, current: e.target.value }))} className={fieldClass} />
          </div>
          <div>
            <label htmlFor="pw-new" className="block text-sm font-medium text-gray-700 mb-1.5">Neues Passwort</label>
            <input id="pw-new" type="password" required minLength={10} autoComplete="new-password" value={pw.next} onChange={(e) => setPw((p) => ({ ...p, next: e.target.value }))} className={fieldClass} />
          </div>
          <div>
            <label htmlFor="pw-con" className="block text-sm font-medium text-gray-700 mb-1.5">Neues Passwort wiederholen</label>
            <input id="pw-con" type="password" required minLength={10} autoComplete="new-password" value={pw.confirm} onChange={(e) => setPw((p) => ({ ...p, confirm: e.target.value }))} className={fieldClass} />
          </div>
          <div className="sm:col-span-3 flex flex-wrap items-center gap-4">
            <button type="submit" disabled={pwState.loading} className="px-5 py-2.5 bg-gray-900 text-white rounded-xl text-sm font-medium hover:bg-rose-600 transition-colors disabled:opacity-60 flex items-center gap-2">
              {pwState.loading && <Loader2 className="w-4 h-4 animate-spin" />} Passwort ändern
            </button>
            {pwState.msg && <p className={`text-sm ${pwState.error ? "text-red-600" : "text-green-700"}`}>{pwState.msg}</p>}
          </div>
        </form>
      </section>

      {/* Speichern-Leiste */}
      <div className="fixed bottom-0 left-0 right-0 lg:left-64 z-30 bg-white/95 backdrop-blur border-t border-gray-200 px-4 sm:px-8 py-3 flex flex-wrap items-center justify-end gap-3">
        {message && (
          <p className={`flex items-center gap-2 text-sm mr-auto ${message.type === "success" ? "text-green-700" : "text-red-600"}`}>
            {message.type === "success" ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            {message.text}
          </p>
        )}
        {!message && dirty && <p className="text-sm text-amber-700 mr-auto">Ungespeicherte Änderungen</p>}
        <button
          onClick={save}
          disabled={saving}
          className="px-6 py-2.5 bg-gray-900 text-white rounded-xl text-sm font-semibold hover:bg-rose-600 transition-colors disabled:opacity-60 flex items-center gap-2 shadow"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Einstellungen speichern
        </button>
      </div>
    </div>
  );
}
