"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Check } from "lucide-react";
import Link from "next/link";
import { useCartStore } from "@/store/useCartStore";

interface Category {
  id: number;
  name: string;
  slug: string;
}

interface Product {
  id: number;
  name: string;
  slug: string;
  price: number;
  images: string[];
  stock: number;
  createdAt?: Date | string;
  category: Category;
}

interface Props {
  products: Product[];
  categories: Category[];
  initialQuery?: string;
}

type SortKey = "new" | "price-asc" | "price-desc" | "name";

export default function ProductGrid({ products, categories, initialQuery = "" }: Props) {
  const [selectedCategory, setSelectedCategory] = useState("Alle");
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [sort, setSort] = useState<SortKey>("new");
  const [justAdded, setJustAdded] = useState<number | null>(null);
  const [limitHit, setLimitHit] = useState<number | null>(null);
  const addItem = useCartStore((s) => s.addItem);

  // Nur Kategorien anzeigen, die auch Produkte haben
  const usedCategories = categories.filter((c) => products.some((p) => p.category.id === c.id));

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchesCategory = selectedCategory === "Alle" || p.category.name === selectedCategory;
      const matchesSearch = !q || p.name.toLowerCase().includes(q) || p.category.name.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
    const sorted = [...list];
    if (sort === "price-asc") sorted.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") sorted.sort((a, b) => b.price - a.price);
    if (sort === "name") sorted.sort((a, b) => a.name.localeCompare(b.name, "de"));
    return sorted;
  }, [products, selectedCategory, searchQuery, sort]);

  function handleAdd(product: Product) {
    const ok = addItem({ id: product.id, name: product.name, price: product.price, image: product.images[0] ?? "", quantity: 1, stock: product.stock });
    if (ok) {
      setJustAdded(product.id);
      setTimeout(() => setJustAdded((id) => (id === product.id ? null : id)), 1800);
    } else {
      setLimitHit(product.id);
      setTimeout(() => setLimitHit((id) => (id === product.id ? null : id)), 2200);
    }
  }

  const chipClass = (active: boolean) =>
    `px-5 sm:px-6 py-2 rounded-full border text-sm font-medium transition-all duration-300 whitespace-nowrap ${
      active
        ? "bg-foreground text-background border-foreground"
        : "bg-surface-light text-foreground/60 border-black/[0.05] hover:border-black/20 hover:text-foreground"
    }`;

  return (
    <>
      {/* Filter */}
      <div className="flex flex-col md:flex-row gap-4 md:gap-6 items-stretch md:items-center justify-between mb-10 md:mb-12">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 -mx-4 px-4 md:mx-0 md:px-0">
          <button onClick={() => setSelectedCategory("Alle")} className={chipClass(selectedCategory === "Alle")}>
            Alle
          </button>
          {usedCategories.map((cat) => (
            <button key={cat.id} onClick={() => setSelectedCategory(cat.name)} className={chipClass(selectedCategory === cat.name)}>
              {cat.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/30" />
            <input
              type="search"
              aria-label="Produkte suchen"
              placeholder="Produkte suchen …"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-surface-light border border-black/[0.05] rounded-xl focus:outline-none focus:border-accent-rose transition-colors text-foreground"
            />
          </div>
          <select
            aria-label="Sortieren"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="py-2.5 pl-3 pr-8 bg-surface-light border border-black/[0.05] rounded-xl text-sm text-foreground/70 focus:outline-none focus:border-accent-rose"
          >
            <option value="new">Neuste zuerst</option>
            <option value="price-asc">Preis aufsteigend</option>
            <option value="price-desc">Preis absteigend</option>
            <option value="name">Name A–Z</option>
          </select>
        </div>
      </div>

      {/* Produkte */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        <AnimatePresence mode="popLayout">
          {filteredProducts.map((product, i) => {
            const soldOut = product.stock <= 0;
            return (
              <motion.div
                key={product.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.35, delay: Math.min(i, 8) * 0.04 }}
                className="group"
              >
                <Link href={`/shop/${product.id}`} className="block">
                  <div className="aspect-[4/5] overflow-hidden rounded-3xl bg-surface-light border border-black/[0.03] relative cursor-pointer">
                    {product.images[0] ? (
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        loading="lazy"
                        className={`w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 ${soldOut ? "grayscale opacity-70" : ""}`}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-foreground/20 text-sm">Kein Bild</div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-white/80 via-transparent to-transparent opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-500" />
                    {!soldOut && product.stock <= 5 && (
                      <div className="absolute top-4 right-4">
                        <div className="px-3 py-1 bg-amber-500 text-white rounded-lg text-[10px] uppercase tracking-widest font-bold shadow">
                          Nur noch {product.stock}
                        </div>
                      </div>
                    )}
                    {soldOut && (
                      <div className="absolute top-4 right-4">
                        <div className="px-3 py-1 bg-red-500 text-white rounded-lg text-[10px] uppercase tracking-widest font-bold shadow">Ausverkauft</div>
                      </div>
                    )}
                    {!soldOut && (
                      <div className="absolute bottom-5 left-5 right-5 translate-y-0 md:translate-y-4 opacity-100 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 transition-all duration-500">
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            handleAdd(product);
                          }}
                          className={`w-full py-3 font-bold rounded-xl transition-colors flex items-center justify-center gap-2 ${
                            justAdded === product.id
                              ? "bg-green-500 text-white"
                              : limitHit === product.id
                              ? "bg-amber-500 text-white"
                              : "bg-foreground text-background hover:bg-accent-rose hover:text-white"
                          }`}
                        >
                          {justAdded === product.id ? (
                            <>
                              <Check className="w-4 h-4" /> Hinzugefügt
                            </>
                          ) : limitHit === product.id ? (
                            "Maximal verfügbar"
                          ) : (
                            "In den Warenkorb"
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </Link>
                <div className="mt-5 flex justify-between items-start gap-3">
                  <div className="min-w-0">
                    <span className="text-xs font-medium uppercase tracking-widest text-foreground/40">{product.category.name}</span>
                    <Link href={`/shop/${product.id}`}>
                      <h3 className="text-lg sm:text-xl font-bold mt-1 group-hover:text-accent-rose transition-colors text-foreground">{product.name}</h3>
                    </Link>
                  </div>
                  <p className="text-lg sm:text-xl font-bold text-foreground/90 shrink-0">CHF {product.price.toFixed(2)}</p>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {filteredProducts.length === 0 && (
        <div className="py-24 text-center">
          <p className="text-foreground/40 text-xl italic">
            {products.length === 0 ? "Bald gibt es hier neue Unikate zu entdecken." : "Keine Produkte gefunden."}
          </p>
          {products.length > 0 && (
            <button
              onClick={() => {
                setSelectedCategory("Alle");
                setSearchQuery("");
              }}
              className="mt-6 text-accent-rose font-bold hover:underline"
            >
              Alle Filter zurücksetzen
            </button>
          )}
        </div>
      )}
    </>
  );
}
