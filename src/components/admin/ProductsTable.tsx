"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil, Trash2, Eye, EyeOff, Star, Search, ExternalLink, ImageOff, AlertCircle, X } from "lucide-react";

interface Category { id: number; name: string; slug: string }
interface Product {
  id: number;
  name: string;
  price: number;
  images: string[];
  stock: number;
  active: boolean;
  featured: boolean;
  category: Category;
}

export default function ProductsTable({ products: initial, categories }: { products: Product[]; categories: Category[] }) {
  const router = useRouter();
  const [products, setProducts] = useState(initial);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter(
      (p) =>
        (!q || p.name.toLowerCase().includes(q)) &&
        (categoryFilter === "all" || String(p.category.id) === categoryFilter) &&
        (statusFilter === "all" || (statusFilter === "active" ? p.active : !p.active))
    );
  }, [products, query, categoryFilter, statusFilter]);

  async function patch(product: Product, data: Partial<Pick<Product, "active" | "featured">>) {
    setBusyId(product.id);
    setError("");
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error ?? "Änderung fehlgeschlagen");
      setProducts((list) => list.map((x) => (x.id === product.id ? { ...x, ...data } : x)));
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Änderung fehlgeschlagen");
    } finally {
      setBusyId(null);
    }
  }

  async function deleteProduct(product: Product) {
    if (!confirm(`«${product.name}» wirklich endgültig löschen?`)) return;
    setBusyId(product.id);
    setError("");
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, { method: "DELETE" });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? "Löschen fehlgeschlagen");
      }
      setProducts((list) => list.filter((x) => x.id !== product.id));
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Löschen fehlgeschlagen");
    } finally {
      setBusyId(null);
    }
  }

  const featuredCount = products.filter((p) => p.featured).length;
  const selectClass = "px-3 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:border-gray-900";

  return (
    <div className="space-y-4">
      {/* Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Produkt suchen …"
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gray-900"
          />
        </div>
        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className={selectClass} aria-label="Kategorie filtern">
          <option value="all">Alle Kategorien</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)} className={selectClass} aria-label="Status filtern">
          <option value="all">Alle</option>
          <option value="active">Nur sichtbare</option>
          <option value="inactive">Nur ausgeblendete</option>
        </select>
      </div>

      {error && (
        <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <p className="flex-1">{error}</p>
          <button onClick={() => setError("")} aria-label="Meldung schliessen"><X className="w-4 h-4" /></button>
        </div>
      )}

      <p className="text-xs text-gray-500">
        <Star className="w-3.5 h-3.5 inline -mt-0.5 fill-amber-400 text-amber-400" /> = auf der Startseite ({featuredCount}/3) ·{" "}
        <Eye className="w-3.5 h-3.5 inline -mt-0.5" /> = im Shop sichtbar / ausblenden
      </p>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[720px]">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left px-5 py-3 text-gray-400 font-medium">Produkt</th>
                <th className="text-left px-5 py-3 text-gray-400 font-medium">Kategorie</th>
                <th className="text-left px-5 py-3 text-gray-400 font-medium">Preis</th>
                <th className="text-left px-5 py-3 text-gray-400 font-medium">Lager</th>
                <th className="text-left px-5 py-3 text-gray-400 font-medium">Status</th>
                <th className="text-right px-5 py-3 text-gray-400 font-medium">Aktionen</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((product) => (
                <tr key={product.id} className={`border-b border-gray-50 last:border-0 ${busyId === product.id ? "opacity-50" : ""}`}>
                  <td className="px-5 py-3.5">
                    <Link href={`/admin/products/${product.id}/edit`} className="flex items-center gap-3 group">
                      {product.images[0] ? (
                        <img src={product.images[0]} alt="" className="w-11 h-11 rounded-xl object-cover bg-gray-100 shrink-0" />
                      ) : (
                        <div className="w-11 h-11 rounded-xl bg-gray-100 flex items-center justify-center shrink-0">
                          <ImageOff className="w-4 h-4 text-gray-300" />
                        </div>
                      )}
                      <span className="font-medium text-gray-900 group-hover:text-rose-600">{product.name}</span>
                    </Link>
                  </td>
                  <td className="px-5 py-3.5 text-gray-500">{product.category.name}</td>
                  <td className="px-5 py-3.5 font-medium whitespace-nowrap">CHF {product.price.toFixed(2)}</td>
                  <td className="px-5 py-3.5">
                    <span className={product.stock === 0 ? "text-red-600 font-semibold" : product.stock <= 3 ? "text-amber-600 font-semibold" : "text-gray-500"}>
                      {product.stock === 0 ? "ausverkauft" : product.stock}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${product.active ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-500"}`}>
                      {product.active ? "Sichtbar" : "Ausgeblendet"}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => patch(product, { featured: !product.featured })}
                        disabled={busyId !== null}
                        title={product.featured ? "Von der Startseite entfernen" : "Auf der Startseite zeigen"}
                        className="p-2 rounded-lg hover:bg-amber-50 transition-colors"
                      >
                        <Star className={`w-4 h-4 ${product.featured ? "fill-amber-400 text-amber-400" : "text-gray-300"}`} />
                      </button>
                      <button
                        onClick={() => patch(product, { active: !product.active })}
                        disabled={busyId !== null}
                        title={product.active ? "Im Shop ausblenden" : "Im Shop anzeigen"}
                        className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                      >
                        {product.active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </button>
                      {product.active && (
                        <a href={`/shop/${product.id}`} target="_blank" rel="noopener noreferrer" title="Im Shop ansehen" className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                      <Link href={`/admin/products/${product.id}/edit`} title="Bearbeiten" className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
                        <Pencil className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => deleteProduct(product)}
                        disabled={busyId !== null}
                        title="Löschen"
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-gray-400">
                    {products.length === 0 ? (
                      <>
                        Noch keine Produkte.{" "}
                        <Link href="/admin/products/new" className="text-gray-900 underline">Jetzt das erste Produkt erstellen</Link>
                      </>
                    ) : (
                      "Keine Produkte gefunden."
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
