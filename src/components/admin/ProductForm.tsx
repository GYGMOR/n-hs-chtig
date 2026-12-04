"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, X, Upload, ChevronLeft, ChevronRight, Star, AlertCircle } from "lucide-react";
import RichTextEditor from "./RichTextEditor";

interface Category { id: number; name: string }

interface ProductFormData {
  name: string;
  slug: string;
  description: string;
  price: string;
  stock: string;
  categoryId: string;
  active: boolean;
  featured: boolean;
  images: string[];
}

interface Props {
  categories: Category[];
  productId?: number;
  featuredCount: number;
  initial?: Partial<ProductFormData>;
}

const MAX_FEATURED = 3;

export default function ProductForm({ categories, productId, initial, featuredCount }: Props) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState("");
  const [dragOver, setDragOver] = useState(false);

  const [form, setForm] = useState<ProductFormData>({
    name: initial?.name ?? "",
    slug: initial?.slug ?? "",
    description: initial?.description ?? "",
    price: initial?.price ?? "",
    stock: initial?.stock ?? "1",
    categoryId: initial?.categoryId ?? String(categories[0]?.id ?? ""),
    active: initial?.active ?? true,
    featured: initial?.featured ?? false,
    images: initial?.images ?? [],
  });

  // Wurde das Produkt beim Laden schon auf der Startseite gezeigt, zählt es nicht doppelt
  const othersFeatured = featuredCount - (initial?.featured ? 1 : 0);
  const isFeaturedDisabled = !form.featured && othersFeatured >= MAX_FEATURED;

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const { name, value, type } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? (e.target as HTMLInputElement).checked : value }));
  }

  async function handleFileUpload(files: FileList | null) {
    if (!files?.length) return;
    const list = Array.from(files);
    setUploading({ done: 0, total: list.length });
    setError("");
    const errors: string[] = [];

    for (const [i, file] of list.entries()) {
      const fd = new FormData();
      fd.append("file", file);
      try {
        const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.url) {
          setForm((prev) => ({ ...prev, images: [...prev.images, data.url] }));
        } else {
          errors.push(`${file.name}: ${data.error ?? "Upload fehlgeschlagen"}`);
        }
      } catch {
        errors.push(`${file.name}: Verbindung fehlgeschlagen`);
      }
      setUploading({ done: i + 1, total: list.length });
    }
    setUploading(null);
    if (errors.length) setError(errors.join(" · "));
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function removeImage(idx: number) {
    setForm((prev) => ({ ...prev, images: prev.images.filter((_, i) => i !== idx) }));
  }

  function moveImage(idx: number, dir: -1 | 1) {
    setForm((prev) => {
      const images = [...prev.images];
      const target = idx + dir;
      if (target < 0 || target >= images.length) return prev;
      [images[idx], images[target]] = [images[target], images[idx]];
      return { ...prev, images };
    });
  }

  function makeMain(idx: number) {
    setForm((prev) => {
      const images = [...prev.images];
      const [img] = images.splice(idx, 1);
      return { ...prev, images: [img, ...images] };
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const url = productId ? `/api/admin/products/${productId}` : "/api/admin/products";
    const method = productId ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, slug: form.slug || form.name }),
      });
      if (res.ok) {
        router.push("/admin/products");
        router.refresh();
        return;
      }
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Fehler beim Speichern");
    } catch {
      setError("Keine Verbindung zum Server – bitte erneut versuchen.");
    }
    setLoading(false);
  }

  const fieldClass = "w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-gray-900 focus:bg-white transition-colors text-gray-900 text-sm";
  const labelClass = "block text-sm font-medium text-gray-700 mb-1.5";
  const cardClass = "bg-white rounded-2xl border border-gray-100 p-5 sm:p-6";

  if (categories.length === 0) {
    return (
      <div className="max-w-2xl bg-amber-50 border border-amber-200 rounded-2xl p-6 text-amber-900">
        <p className="font-semibold mb-2">Zuerst eine Kategorie anlegen</p>
        <p className="text-sm mb-4">Jedes Produkt gehört zu einer Kategorie (z. B. «Taschen»). Es gibt noch keine.</p>
        <Link href="/admin/categories" className="inline-flex px-4 py-2 bg-gray-900 text-white rounded-xl text-sm font-medium hover:bg-rose-600">
          Zu den Kategorien
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-6">
      {/* 1. Grunddaten */}
      <section className={cardClass}>
        <h2 className="font-semibold text-gray-900 mb-4">1. Grunddaten</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="p-name" className={labelClass}>Produktname *</label>
            <input id="p-name" required name="name" value={form.name} onChange={handleChange} placeholder="z. B. Leinen-Kissenbezug Sand" className={fieldClass} />
          </div>
          <div>
            <label htmlFor="p-price" className={labelClass}>Preis in CHF *</label>
            <input id="p-price" required type="number" min="0" step="0.05" name="price" value={form.price} onChange={handleChange} placeholder="z. B. 49.90" className={fieldClass} />
          </div>
          <div>
            <label htmlFor="p-stock" className={labelClass}>Lagerbestand (Stück) *</label>
            <input id="p-stock" required type="number" min="0" step="1" name="stock" value={form.stock} onChange={handleChange} className={fieldClass} />
            <p className="text-xs text-gray-400 mt-1">Bei einem Unikat: 1. Bei 0 wird «Ausverkauft» angezeigt.</p>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="p-cat" className={labelClass}>Kategorie *</label>
            <select id="p-cat" required name="categoryId" value={form.categoryId} onChange={handleChange} className={fieldClass}>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <p className="text-xs text-gray-400 mt-1">
              Neue Kategorie? Unter <Link href="/admin/categories" className="underline">Kategorien</Link> anlegen.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Bilder */}
      <section className={cardClass}>
        <h2 className="font-semibold text-gray-900 mb-1">2. Bilder</h2>
        <p className="text-xs text-gray-500 mb-4">Das erste Bild ist das Hauptbild (Shop-Übersicht & Warenkorb). Mit den Pfeilen änderst du die Reihenfolge.</p>

        <div
          role="button"
          tabIndex={0}
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && fileInputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            handleFileUpload(e.dataTransfer.files);
          }}
          className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
            dragOver ? "border-rose-400 bg-rose-50" : "border-gray-200 hover:border-gray-400 hover:bg-gray-50"
          }`}
        >
          {uploading ? (
            <div className="flex flex-col items-center gap-2 text-gray-500">
              <Loader2 className="w-8 h-8 animate-spin" />
              <span className="text-sm">
                Bild {Math.min(uploading.done + 1, uploading.total)} von {uploading.total} wird hochgeladen …
              </span>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 text-gray-400">
              <Upload className="w-8 h-8" />
              <p className="text-sm font-medium text-gray-600">Bilder hier hineinziehen oder klicken</p>
              <p className="text-xs text-gray-400">JPG, PNG, WEBP · max. 10 MB pro Bild · mehrere gleichzeitig möglich</p>
            </div>
          )}
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple
          className="hidden"
          onChange={(e) => handleFileUpload(e.target.files)}
        />

        {form.images.length > 0 && (
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {form.images.map((url, i) => (
              <div key={`${url}-${i}`} className="relative group rounded-xl overflow-hidden border border-gray-100 bg-gray-50">
                <img src={url} alt="" className="w-full aspect-square object-cover" />
                <button
                  type="button"
                  onClick={() => removeImage(i)}
                  aria-label="Bild entfernen"
                  className="absolute top-1.5 right-1.5 w-7 h-7 bg-white/95 hover:bg-red-500 hover:text-white text-gray-700 rounded-full flex items-center justify-center transition-colors shadow"
                >
                  <X className="w-4 h-4" />
                </button>
                {i === 0 ? (
                  <span className="absolute top-1.5 left-1.5 text-[10px] bg-gray-900 text-white rounded-md px-1.5 py-0.5 font-bold">Hauptbild</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => makeMain(i)}
                    className="absolute top-1.5 left-1.5 text-[10px] bg-white/95 text-gray-700 rounded-md px-1.5 py-0.5 font-bold flex items-center gap-1 hover:bg-gray-900 hover:text-white"
                  >
                    <Star className="w-3 h-3" /> Als Hauptbild
                  </button>
                )}
                <div className="absolute bottom-1.5 inset-x-1.5 flex justify-between">
                  <button type="button" disabled={i === 0} onClick={() => moveImage(i, -1)} aria-label="Nach vorne" className="w-7 h-7 rounded-full bg-white/95 shadow flex items-center justify-center disabled:opacity-0">
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button type="button" disabled={i === form.images.length - 1} onClick={() => moveImage(i, 1)} aria-label="Nach hinten" className="w-7 h-7 rounded-full bg-white/95 shadow flex items-center justify-center disabled:opacity-0">
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
        {form.images.length === 0 && !uploading && (
          <p className="text-xs text-amber-600 mt-3">Tipp: Ohne Bild zeigt der Shop einen leeren Platzhalter – mindestens ein Bild wird empfohlen.</p>
        )}
      </section>

      {/* 3. Beschreibung */}
      <section className={cardClass}>
        <h2 className="font-semibold text-gray-900 mb-1">3. Beschreibung</h2>
        <p className="text-xs text-gray-500 mb-4">Material, Masse, Pflegehinweise … Mit den Knöpfen kannst du Text fett machen, Listen oder Zwischentitel einfügen.</p>
        <RichTextEditor value={form.description} onChange={(html) => setForm((p) => ({ ...p, description: html }))} />
      </section>

      {/* 4. Sichtbarkeit */}
      <section className={cardClass}>
        <h2 className="font-semibold text-gray-900 mb-4">4. Sichtbarkeit</h2>
        <div className="space-y-3">
          <label className="flex items-start gap-3 cursor-pointer">
            <input type="checkbox" name="active" checked={form.active} onChange={handleChange} className="w-4 h-4 mt-0.5 rounded border-gray-300 accent-gray-900" />
            <span>
              <span className="text-sm font-medium text-gray-800 block">Im Shop sichtbar</span>
              <span className="text-xs text-gray-500">Ausschalten, um ein Produkt vorzubereiten oder vorübergehend zu verstecken.</span>
            </span>
          </label>
          <label className={`flex items-start gap-3 ${isFeaturedDisabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}>
            <input
              type="checkbox"
              name="featured"
              checked={form.featured}
              disabled={isFeaturedDisabled}
              onChange={handleChange}
              className="w-4 h-4 mt-0.5 rounded border-gray-300 accent-gray-900"
            />
            <span>
              <span className="text-sm font-medium text-gray-800 block">Auf der Startseite zeigen</span>
              <span className="text-xs text-gray-500">
                {isFeaturedDisabled
                  ? "Es sind bereits 3 Produkte auf der Startseite. Entferne zuerst eines (Stern in der Produktliste)."
                  : "Maximal 3 Produkte erscheinen im Bereich «Kuratierte Meisterstücke»."}
              </span>
            </span>
          </label>
        </div>
      </section>

      {error && (
        <div role="alert" className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" /> {error}
        </div>
      )}

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={loading || !!uploading}
          className="px-6 py-3 bg-gray-900 text-white rounded-xl text-sm font-semibold hover:bg-rose-600 transition-colors disabled:opacity-60 flex items-center gap-2"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          {productId ? "Änderungen speichern" : "Produkt erstellen"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/products")}
          className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-200 transition-colors"
        >
          Abbrechen
        </button>
      </div>
    </form>
  );
}
